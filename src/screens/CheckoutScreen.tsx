import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Button, Card, SectionHeader, styles } from '../components/ui';
import { ApiError, api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { RootStackParamList } from '../navigation/types';
import { useAuthErrorText } from './auth/AuthForm';
import { useI18n } from '../i18n';
import { StringKey } from '../i18n/strings';
import { openRazorpayCheckout } from '../payments/razorpay';
import { PaymentCancelled, PaymentFailed, PaymentOrder, PaymentSuccess } from '../payments/types';
import { colors, radius, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Checkout'>;

type Method = 'upi' | 'card' | 'netbanking';
type Quote = { price: number; discount: number; gst: number; total: number };

/** Same rounding as the server's quote(); only used until the server's numbers arrive. */
const localQuote = (base: number, rate: number): Quote => {
  const discount = Math.round(base * rate);
  const gst = Math.round((base - discount) * 0.18);
  return { price: base, discount, gst, total: base - discount + gst };
};

const METHODS: { id: Method; label: StringKey; icon: 'phone-portrait-outline' | 'card-outline' | 'business-outline' }[] = [
  { id: 'upi', label: 'methodUpi', icon: 'phone-portrait-outline' },
  { id: 'card', label: 'methodCard', icon: 'card-outline' },
  { id: 'netbanking', label: 'methodNetbanking', icon: 'business-outline' },
];

export default function CheckoutScreen({ route, navigation }: Props) {
  const { kind, id } = route.params;
  const { applyUser } = useAuth();
  const { getDocument, getBatch, getCourse } = useData();
  const { t, tc, price } = useI18n();
  const formatPrice = price;
  const [method, setMethod] = useState<Method>('upi');
  const [coupon, setCoupon] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponMsg, setCouponMsg] = useState('');
  const [couponOk, setCouponOk] = useState(false);
  const [serverQuote, setServerQuote] = useState<Quote | null>(null);
  // 'confirming' = paid in Razorpay, waiting for the server to confirm; 'pending' = paid, server not reachable yet.
  const [status, setStatus] = useState<'idle' | 'paying' | 'confirming' | 'pending' | 'done'>('idle');
  const [payError, setPayError] = useState('');
  const errorText = useAuthErrorText();

  const item =
    kind === 'document'
      ? (() => { const d = getDocument(id)!; return { title: tc(d.title), sub: t('subDocument', { type: tc(d.type), n: d.pages }), price: d.price }; })()
      : kind === 'course'
        ? (() => { const c = getCourse(id)!; return { title: tc(c.title), sub: t('subCourse', { name: tc(c.instructor) }), price: c.price }; })()
        : (() => { const b = getBatch(id)!; return { title: tc(b.name), sub: t('subBatch', { schedule: tc(b.schedule) }), price: b.fee }; })();

  // The server decides the price; these are the numbers it will charge.
  const { price: base, discount: off, gst: tax, total } = serverQuote ?? localQuote(item.price, 0);

  useEffect(() => {
    api<Quote>('/payments/quote', { method: 'POST', body: { kind, id } })
      .then(setServerQuote)
      .catch(() => {});
  }, [kind, id]);

  const applyCoupon = async () => {
    const code = coupon.trim().toUpperCase();
    if (!code) return;
    try {
      const q = await api<Quote>('/payments/quote', { method: 'POST', body: { kind, id, coupon: code } });
      setServerQuote(q);
      setAppliedCoupon(code);
      setCouponOk(true);
      setCouponMsg(t('couponApplied', { n: Math.round((q.discount / q.price) * 100) }));
    } catch (err) {
      setCouponOk(false);
      setCouponMsg(err instanceof ApiError && err.status === 400 ? t('invalidCoupon') : t('errNetwork'));
    }
  };

  /** Sends Razorpay's result to the server, which checks the signature and unlocks the item. */
  const confirm = async (paid: PaymentSuccess) => {
    setStatus('confirming');
    try {
      applyUser(await api('/payments/verify', { method: 'POST', body: paid }));
      setStatus('done');
    } catch {
      // The money is taken; Razorpay's webhook still unlocks the item on the server.
      setStatus('pending');
    }
  };

  const pay = async () => {
    setStatus('paying');
    setPayError('');
    let order: PaymentOrder;
    try {
      order = await api<PaymentOrder>('/payments/order', { method: 'POST', body: { kind, id, coupon: appliedCoupon ?? undefined } });
    } catch (err) {
      setStatus('idle');
      if (err instanceof ApiError && err.status === 409 && /already/i.test(err.message)) setPayError(t('alreadyOwned'));
      else if (err instanceof ApiError && err.status === 409) setPayError(errorText('batchFull'));
      else if (err instanceof ApiError && err.status === 503) setPayError(t('errPaymentRequired'));
      else setPayError(err instanceof ApiError && err.status === 0 ? t('errNetwork') : t('errServer'));
      return;
    }
    let paid: PaymentSuccess;
    try {
      paid = await openRazorpayCheckout({ order, appName: t('appName'), description: item.title, method, color: colors.primary });
    } catch (err) {
      setStatus('idle');
      setPayError(err instanceof PaymentCancelled ? t('paymentCancelled') : err instanceof PaymentFailed ? t('paymentFailed') : t('errServer'));
      return;
    }
    await confirm(paid);
  };

  /** After a 'pending' payment: reload the account from the server to see if the webhook has unlocked it. */
  const checkAgain = async () => {
    setStatus('confirming');
    try {
      const user = await api<{ enrolledCourses?: string[]; enrolledBatches?: string[]; purchasedDocs?: string[] }>('/auth/me');
      applyUser(user);
      const owned = (kind === 'course' ? user.enrolledCourses : kind === 'batch' ? user.enrolledBatches : user.purchasedDocs) ?? [];
      setStatus(owned.includes(id) ? 'done' : 'pending');
    } catch {
      setStatus('pending');
    }
  };

  if (status === 'confirming' || status === 'pending') {
    return (
      <View style={[styles.screen, { alignItems: 'center', justifyContent: 'center', padding: spacing.xl }]}>
        {status === 'confirming' ? (
          <ActivityIndicator size="large" color={colors.primary} />
        ) : (
          <Ionicons name="time-outline" size={72} color={colors.accent} />
        )}
        <Text style={[styles.title, { fontSize: 20, marginTop: spacing.md, textAlign: 'center' }]}>
          {status === 'confirming' ? t('confirmingPayment') : t('paymentPendingTitle')}
        </Text>
        {status === 'pending' && (
          <>
            <Text style={[styles.subtitle, { textAlign: 'center', marginTop: 6 }]}>{t('paymentPendingBody')}</Text>
            <Button title={t('checkAgain')} icon="refresh" style={{ marginTop: spacing.xl, alignSelf: 'stretch' }} onPress={checkAgain} />
            <Button title={t('done')} variant="outline" style={{ marginTop: spacing.sm, alignSelf: 'stretch' }} onPress={() => navigation.goBack()} />
          </>
        )}
      </View>
    );
  }

  if (status === 'done') {
    return (
      <View style={[styles.screen, { alignItems: 'center', justifyContent: 'center', padding: spacing.xl }]}>
        <Ionicons name="checkmark-circle" size={88} color={colors.success} />
        <Text style={[styles.title, { fontSize: 22, marginTop: spacing.md }]}>{t('paymentSuccess')}</Text>
        <Text style={[styles.subtitle, { textAlign: 'center', marginTop: 6 }]}>
          {kind === 'document' ? t('docNowInLibrary') : t('enrolledUnlocked')}
        </Text>
        <Button title={t('done')} style={{ marginTop: spacing.xl, alignSelf: 'stretch' }} onPress={() => navigation.goBack()} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Card>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.subtitle}>{item.sub}</Text>
      </Card>

      <SectionHeader title={t('coupon')} />
      <View style={[styles.row, { gap: spacing.sm }]}>
        <TextInput
          value={coupon}
          onChangeText={setCoupon}
          placeholder={t('tryCoupon')}
          autoCapitalize="characters"
          placeholderTextColor={colors.muted}
          style={[styles.search, { flex: 1, marginBottom: 0, paddingVertical: 10, color: colors.text }]}
        />
        <Button title={t('apply')} variant="outline" onPress={applyCoupon} />
      </View>
      {!!couponMsg && <Text style={{ marginTop: 6, color: couponOk ? colors.success : colors.danger }}>{couponMsg}</Text>}

      <SectionHeader title={t('paymentMethod')} />
      {METHODS.map((m) => (
        <Pressable
          key={m.id}
          onPress={() => setMethod(m.id)}
          style={[styles.card, styles.row, { padding: spacing.md, borderWidth: 1.5, borderColor: method === m.id ? colors.primary : colors.border, borderRadius: radius.md }]}
        >
          <Ionicons name={m.icon} size={22} color={colors.primary} />
          <Text style={[styles.body, { flex: 1, marginLeft: 10, fontWeight: '600' }]}>{t(m.label)}</Text>
          <Ionicons name={method === m.id ? 'radio-button-on' : 'radio-button-off'} size={20} color={colors.primary} />
        </Pressable>
      ))}

      <SectionHeader title={t('summary')} />
      <Card>
        {[
          [t('price'), formatPrice(base)],
          [t('discount'), off ? `– ${formatPrice(off)}` : '—'],
          [t('gst'), formatPrice(tax)],
        ].map(([k, v]) => (
          <View key={k} style={[styles.between, { paddingVertical: 4 }]}>
            <Text style={styles.subtitle}>{k}</Text>
            <Text style={styles.body}>{v}</Text>
          </View>
        ))}
        <View style={[styles.between, { borderTopWidth: 1, borderColor: colors.border, marginTop: 8, paddingTop: 10 }]}>
          <Text style={styles.title}>{t('total')}</Text>
          <Text style={[styles.title, { fontSize: 20 }]}>{formatPrice(total)}</Text>
        </View>
      </Card>

      {!!payError && <Text style={{ color: colors.danger, marginTop: spacing.md, textAlign: 'center' }}>{payError}</Text>}
      {status === 'paying' ? (
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: spacing.lg }} />
      ) : (
        <Button title={t('pay', { amount: formatPrice(total) })} icon="lock-closed" onPress={pay} />
      )}
      <View style={[styles.row, { justifyContent: 'center', marginTop: spacing.md, gap: 6 }]}>
        <Ionicons name="shield-checkmark-outline" size={16} color={colors.muted} />
        <Text style={[styles.subtitle, { marginTop: 0 }]}>{t('securedByRazorpay')}</Text>
      </View>
    </ScrollView>
  );
}
