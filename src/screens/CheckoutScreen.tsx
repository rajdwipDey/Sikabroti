import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Button, Card, SectionHeader, styles } from '../components/ui';
import { useApp } from '../context/AppContext';
import { documents, getBatch, getCourse } from '../data/mockData';
import { RootStackParamList } from '../navigation/types';
import { colors, formatPrice, radius, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Checkout'>;

const METHODS = [
  { id: 'upi', label: 'UPI', icon: 'phone-portrait-outline' as const },
  { id: 'card', label: 'Credit / Debit card', icon: 'card-outline' as const },
  { id: 'netbanking', label: 'Net banking', icon: 'business-outline' as const },
];
const COUPONS: Record<string, number> = { LEARN10: 0.1, STUDENT20: 0.2 };

export default function CheckoutScreen({ route, navigation }: Props) {
  const { kind, id } = route.params;
  const app = useApp();
  const [method, setMethod] = useState('upi');
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState('');
  const [status, setStatus] = useState<'idle' | 'paying' | 'done'>('idle');

  const item =
    kind === 'document'
      ? (() => { const d = documents.find((x) => x.id === id)!; return { title: d.title, sub: `${d.type} · ${d.pages} pages`, price: d.price }; })()
      : kind === 'course'
        ? (() => { const c = getCourse(id)!; return { title: c.title, sub: `Course · ${c.instructor}`, price: c.price }; })()
        : (() => { const b = getBatch(id)!; return { title: b.name, sub: `Batch · ${b.schedule}`, price: b.fee }; })();

  const off = Math.round(item.price * discount);
  const tax = Math.round((item.price - off) * 0.18);
  const total = item.price - off + tax;

  const applyCoupon = () => {
    const pct = COUPONS[coupon.trim().toUpperCase()];
    setDiscount(pct ?? 0);
    setCouponMsg(pct ? `Coupon applied: ${pct * 100}% off` : 'Invalid coupon code');
  };

  const pay = () => {
    setStatus('paying');
    // Demo only: replace with a real payment gateway (e.g. Razorpay / Stripe SDK) and server-side verification.
    setTimeout(() => {
      if (kind === 'document') app.purchaseDoc(id);
      else if (kind === 'course') app.enrollCourse(id);
      else app.enrollBatch(id, getBatch(id)!.courseId);
      setStatus('done');
    }, 1500);
  };

  if (status === 'done') {
    return (
      <View style={[styles.screen, { alignItems: 'center', justifyContent: 'center', padding: spacing.xl }]}>
        <Ionicons name="checkmark-circle" size={88} color={colors.success} />
        <Text style={[styles.title, { fontSize: 22, marginTop: spacing.md }]}>Payment successful</Text>
        <Text style={[styles.subtitle, { textAlign: 'center', marginTop: 6 }]}>
          {kind === 'document' ? 'The document is now in My Library.' : 'You are enrolled. Your classes and recordings are unlocked.'}
        </Text>
        <Button title="Done" style={{ marginTop: spacing.xl, alignSelf: 'stretch' }} onPress={() => navigation.goBack()} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Card>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.subtitle}>{item.sub}</Text>
      </Card>

      <SectionHeader title="Coupon" />
      <View style={[styles.row, { gap: spacing.sm }]}>
        <TextInput
          value={coupon}
          onChangeText={setCoupon}
          placeholder="Try LEARN10"
          autoCapitalize="characters"
          placeholderTextColor={colors.muted}
          style={[styles.search, { flex: 1, marginBottom: 0, paddingVertical: 10, color: colors.text }]}
        />
        <Button title="Apply" variant="outline" onPress={applyCoupon} />
      </View>
      {!!couponMsg && <Text style={{ marginTop: 6, color: discount ? colors.success : colors.danger }}>{couponMsg}</Text>}

      <SectionHeader title="Payment method" />
      {METHODS.map((m) => (
        <Pressable
          key={m.id}
          onPress={() => setMethod(m.id)}
          style={[styles.card, styles.row, { padding: spacing.md, borderWidth: 1.5, borderColor: method === m.id ? colors.primary : colors.border, borderRadius: radius.md }]}
        >
          <Ionicons name={m.icon} size={22} color={colors.primary} />
          <Text style={[styles.body, { flex: 1, marginLeft: 10, fontWeight: '600' }]}>{m.label}</Text>
          <Ionicons name={method === m.id ? 'radio-button-on' : 'radio-button-off'} size={20} color={colors.primary} />
        </Pressable>
      ))}

      <SectionHeader title="Summary" />
      <Card>
        {[
          ['Price', formatPrice(item.price)],
          ['Discount', off ? `– ${formatPrice(off)}` : '—'],
          ['GST (18%)', formatPrice(tax)],
        ].map(([k, v]) => (
          <View key={k} style={[styles.between, { paddingVertical: 4 }]}>
            <Text style={styles.subtitle}>{k}</Text>
            <Text style={styles.body}>{v}</Text>
          </View>
        ))}
        <View style={[styles.between, { borderTopWidth: 1, borderColor: colors.border, marginTop: 8, paddingTop: 10 }]}>
          <Text style={styles.title}>Total</Text>
          <Text style={[styles.title, { fontSize: 20 }]}>{formatPrice(total)}</Text>
        </View>
      </Card>

      {status === 'paying' ? (
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: spacing.lg }} />
      ) : (
        <Button title={`Pay ${formatPrice(total)}`} icon="lock-closed" onPress={pay} />
      )}
      <Text style={[styles.subtitle, { textAlign: 'center', marginTop: spacing.md }]}>Demo checkout – no real payment is taken.</Text>
    </ScrollView>
  );
}
