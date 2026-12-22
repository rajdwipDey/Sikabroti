import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Button, Card, SectionHeader, styles } from '../components/ui';
import { useApp } from '../context/AppContext';
import { useData } from '../context/DataContext';
import { RootStackParamList } from '../navigation/types';
import { useAuthErrorText } from './auth/AuthForm';
import { useI18n } from '../i18n';
import { StringKey } from '../i18n/strings';
import { colors, radius, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Checkout'>;

const METHODS: { id: string; label: StringKey; icon: 'phone-portrait-outline' | 'card-outline' | 'business-outline' }[] = [
  { id: 'upi', label: 'methodUpi', icon: 'phone-portrait-outline' },
  { id: 'card', label: 'methodCard', icon: 'card-outline' },
  { id: 'netbanking', label: 'methodNetbanking', icon: 'business-outline' },
];
const COUPONS: Record<string, number> = { LEARN10: 0.1, STUDENT20: 0.2 };

export default function CheckoutScreen({ route, navigation }: Props) {
  const { kind, id } = route.params;
  const app = useApp();
  const { getDocument, getBatch, getCourse } = useData();
  const { t, tc, price } = useI18n();
  const formatPrice = price;
  const [method, setMethod] = useState('upi');
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState('');
  const [status, setStatus] = useState<'idle' | 'paying' | 'done'>('idle');
  const [payError, setPayError] = useState('');
  const errorText = useAuthErrorText();

  const item =
    kind === 'document'
      ? (() => { const d = getDocument(id)!; return { title: tc(d.title), sub: t('subDocument', { type: tc(d.type), n: d.pages }), price: d.price }; })()
      : kind === 'course'
        ? (() => { const c = getCourse(id)!; return { title: tc(c.title), sub: t('subCourse', { name: tc(c.instructor) }), price: c.price }; })()
        : (() => { const b = getBatch(id)!; return { title: tc(b.name), sub: t('subBatch', { schedule: tc(b.schedule) }), price: b.fee }; })();

  const off = Math.round(item.price * discount);
  const tax = Math.round((item.price - off) * 0.18);
  const total = item.price - off + tax;

  const applyCoupon = () => {
    const pct = COUPONS[coupon.trim().toUpperCase()];
    setDiscount(pct ?? 0);
    setCouponMsg(pct ? t('couponApplied', { n: pct * 100 }) : t('invalidCoupon'));
  };

  const pay = async () => {
    setStatus('paying');
    setPayError('');
    // Demo checkout: the server enrolls without payment while DEMO_CHECKOUT=true. Razorpay replaces this.
    const res = await (kind === 'document' ? app.purchaseDoc(id) : kind === 'course' ? app.enrollCourse(id) : app.enrollBatch(id));
    if (res.ok) setStatus('done');
    else {
      setStatus('idle');
      setPayError(errorText(res.error));
    }
  };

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
      {!!couponMsg && <Text style={{ marginTop: 6, color: discount ? colors.success : colors.danger }}>{couponMsg}</Text>}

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
          [t('price'), formatPrice(item.price)],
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
      <Text style={[styles.subtitle, { textAlign: 'center', marginTop: spacing.md }]}>{t('demoCheckout')}</Text>
    </ScrollView>
  );
}
