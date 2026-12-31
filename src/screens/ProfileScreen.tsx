import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, Platform, ScrollView, Text, View } from 'react-native';
import { Button, Card, styles } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { useI18n } from '../i18n';
import { LanguageSwitch, ThemeSwitch } from '../navigation/Header';
import { colors, spacing } from '../theme';
import { Field, useAuthErrorText } from './auth/AuthForm';

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');

/** Round badge with the student's initials. */
export function Avatar({ name, size = 72 }: { name: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: '#fff', fontWeight: '800', fontSize: size * 0.38 }}>{initials(name) || '?'}</Text>
    </View>
  );
}

/** Asks before signing out (a native dialog; the browser's confirm on web). */
export function confirmLogout(t: ReturnType<typeof useI18n>['t'], logout: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${t('logoutConfirmTitle')}\n${t('logoutConfirmBody')}`)) logout();
    return;
  }
  Alert.alert(t('logoutConfirmTitle'), t('logoutConfirmBody'), [
    { text: t('cancel'), style: 'cancel' },
    { text: t('logout'), style: 'destructive', onPress: logout },
  ]);
}

export default function ProfileScreen() {
  const { t, num, date } = useI18n();
  const { student, updateProfile, logout } = useAuth();
  const app = useApp();
  const errorText = useAuthErrorText();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', className: '' });
  const [error, setError] = useState<string>();
  const [saved, setSaved] = useState(false);
  if (!student) return null;

  const startEdit = () => {
    setForm({ name: student.name, phone: student.phone ?? '', className: student.className ?? '' });
    setError(undefined);
    setSaved(false);
    setEditing(true);
  };
  const save = async () => {
    const res = await updateProfile(form);
    if (!res.ok) return setError(errorText(res.error));
    setEditing(false);
    setSaved(true);
  };

  const stats = [
    { label: t('tileCourses'), value: app.enrolledCourses.length, icon: 'school' as const },
    { label: t('tileBatches'), value: app.enrolledBatches.length, icon: 'people' as const },
    { label: t('tileDocuments'), value: app.purchasedDocs.length, icon: 'document-text' as const },
  ];
  const details: [keyof typeof Ionicons.glyphMap, string, string | undefined][] = [
    ['mail-outline', t('email'), student.email],
    ['call-outline', t('mobileNumber'), student.phone ? `+91 ${num(student.phone)}` : undefined],
    ['ribbon-outline', t('studentClass'), student.className],
    ['id-card-outline', t('studentId'), student.id.slice(-8).toUpperCase()],
    ['calendar-outline', t('memberSince'), date(new Date(student.createdAt).toISOString(), 'dayMonthYear')],
  ];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={{ alignItems: 'center', paddingVertical: spacing.lg }}>
        <Avatar name={student.name} size={84} />
        <Text style={[styles.title, { fontSize: 22, marginTop: spacing.md }]}>{student.name}</Text>
        {!!student.className && <Text style={styles.subtitle}>{student.className}</Text>}
      </View>

      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        {stats.map((st) => (
          <Card key={st.label} style={{ flex: 1, alignItems: 'center', padding: spacing.md }}>
            <Ionicons name={st.icon} size={20} color={colors.primary} />
            <Text style={{ fontSize: 20, fontWeight: '800', color: colors.text, marginTop: 4 }}>{num(st.value)}</Text>
            <Text style={styles.subtitle}>{st.label}</Text>
          </Card>
        ))}
      </View>

      {saved && (
        <Text style={{ color: colors.success, fontWeight: '600', textAlign: 'center', marginBottom: spacing.sm }}>✓ {t('profileSaved')}</Text>
      )}

      {editing ? (
        <Card>
          <Field label={t('fullName')} icon="person-outline" value={form.name} onChangeText={(v) => setForm((f) => ({ ...f, name: v }))} autoCapitalize="words" />
          <Field label={t('mobileOptional')} icon="call-outline" value={form.phone} onChangeText={(v) => setForm((f) => ({ ...f, phone: v }))} placeholder={t('mobilePlaceholder')} keyboardType="phone-pad" maxLength={17} />
          <Field label={t('studentClass')} icon="ribbon-outline" value={form.className} onChangeText={(v) => setForm((f) => ({ ...f, className: v }))} placeholder={t('studentClassPlaceholder')} />
          {!!error && <Text style={{ color: colors.danger, marginBottom: spacing.sm }}>{error}</Text>}
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <Button title={t('cancel')} variant="outline" style={{ flex: 1 }} onPress={() => setEditing(false)} />
            <Button title={t('saveChanges')} icon="checkmark" style={{ flex: 1 }} onPress={save} />
          </View>
        </Card>
      ) : (
        <Card>
          {details.map(([icon, label, value], i) => (
            <View key={label} style={[styles.row, { paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderColor: colors.border }]}>
              <Ionicons name={icon} size={18} color={colors.muted} />
              <Text style={[styles.subtitle, { marginTop: 0, marginLeft: 10, flex: 1 }]}>{label}</Text>
              <Text style={[styles.body, { fontWeight: '600', flexShrink: 1, textAlign: 'right' }]}>{value || '—'}</Text>
            </View>
          ))}
          <Button title={t('editProfile')} icon="create-outline" variant="outline" style={{ marginTop: spacing.md }} onPress={startEdit} />
        </Card>
      )}

      <Text style={[styles.title, { fontSize: 18, marginTop: spacing.lg, marginBottom: spacing.sm }]}>{t('settings')}</Text>
      <Card>
        <View style={[styles.row, { marginBottom: spacing.sm }]}>
          <Ionicons name="contrast-outline" size={18} color={colors.muted} />
          <Text style={[styles.body, { fontWeight: '700', marginLeft: 8 }]}>{t('appearance')}</Text>
        </View>
        <ThemeSwitch />
        <View style={[styles.row, { marginTop: spacing.lg, marginBottom: spacing.sm }]}>
          <Ionicons name="language-outline" size={18} color={colors.muted} />
          <Text style={[styles.body, { fontWeight: '700', marginLeft: 8 }]}>{t('language')}</Text>
        </View>
        <LanguageSwitch />
      </Card>

      <Button title={t('logout')} icon="log-out-outline" variant="danger" onPress={() => confirmLogout(t, logout)} style={{ marginTop: spacing.sm }} />
    </ScrollView>
  );
}
