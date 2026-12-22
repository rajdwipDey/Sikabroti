import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AuthError, MIN_PASSWORD } from '../../context/AuthContext';
import { StringKey } from '../../i18n/strings';
import { HeaderActions } from '../../navigation/SideMenu';
import { useI18n } from '../../i18n';
import { colors, palette, radius, spacing } from '../../theme';

export const authErrorKey: Record<AuthError, StringKey> = {
  emailInvalid: 'errEmailInvalid',
  emailTaken: 'errEmailTaken',
  passwordShort: 'errPasswordShort',
  nameRequired: 'errNameRequired',
  phoneInvalid: 'errPhoneInvalid',
  wrongCredentials: 'errWrongCredentials',
  network: 'errNetwork',
  server: 'errServer',
  batchFull: 'errBatchFull',
  paymentRequired: 'errPaymentRequired',
};
/** Translated message for an auth error (fills in the minimum password length). */
export const useAuthErrorText = () => {
  const { t } = useI18n();
  return (e: AuthError | 'passwordMismatch') => (e === 'passwordMismatch' ? t('errPasswordMismatch') : t(authErrorKey[e], { n: MIN_PASSWORD }));
};

/** Branded page shell shared by the login and sign-up screens. */
export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: insets.bottom + spacing.xl }} keyboardShouldPersistTaps="handled">
        <View style={[s.hero, { paddingTop: insets.top + spacing.lg }]}>
          <View style={[s.bubble, { width: 180, height: 180, right: -50, top: -40, backgroundColor: palette.navy }]} />
          <View style={[s.bubble, { width: 100, height: 100, left: -30, bottom: -50, backgroundColor: palette.maroon }]} />
          {/* Language toggle only; the ☰ menu needs a signed-in student. */}
          <View style={{ alignSelf: 'flex-end' }}>
            <HeaderActions />
          </View>
          <View style={s.logo}>
            <Ionicons name="school" size={34} color={colors.primary} />
          </View>
          <Text style={s.appName}>{t('appName')}</Text>
          <Text style={s.tagline}>{t('tagline')}</Text>
        </View>
        <View style={s.card}>
          <Text style={s.title}>{title}</Text>
          <Text style={s.subtitle}>{subtitle}</Text>
          {children}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

type FieldProps = TextInputProps & {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  error?: string;
  /** Adds a show/hide eye button and hides the text by default. */
  password?: boolean;
};

export function Field({ label, icon, error, password, style, ...input }: FieldProps) {
  const { t } = useI18n();
  const [hidden, setHidden] = useState(true);
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text style={s.label}>{label}</Text>
      <View style={[s.inputRow, focused && { borderColor: colors.primary }, !!error && { borderColor: colors.danger }]}>
        <Ionicons name={icon} size={18} color={focused ? colors.primary : colors.muted} />
        <TextInput
          {...input}
          secureTextEntry={password && hidden}
          placeholderTextColor={colors.muted}
          onFocus={(e) => {
            setFocused(true);
            input.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            input.onBlur?.(e);
          }}
          style={[s.input, style]}
          accessibilityLabel={label}
        />
        {password && (
          <Ionicons
            name={hidden ? 'eye-outline' : 'eye-off-outline'}
            size={20}
            color={colors.muted}
            onPress={() => setHidden((h) => !h)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? t('showPassword') : t('hidePassword')}
            suppressHighlighting
          />
        )}
      </View>
      {!!error && <Text style={s.error}>{error}</Text>}
    </View>
  );
}

export function FormError({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <View style={s.formError} accessibilityRole="alert">
      <Ionicons name="alert-circle" size={18} color={colors.danger} />
      <Text style={[s.error, { marginTop: 0, marginLeft: 6, flex: 1 }]}>{text}</Text>
    </View>
  );
}

export const s = StyleSheet.create({
  hero: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingBottom: 64,
    alignItems: 'center',
    overflow: 'hidden',
  },
  bubble: { position: 'absolute', borderRadius: 999, opacity: 0.35 },
  logo: {
    width: 68,
    height: 68,
    borderRadius: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
  },
  appName: { color: '#fff', fontSize: 28, fontWeight: '800', marginTop: spacing.md },
  tagline: { color: 'rgba(255, 255, 255, 0.8)', marginTop: 4, fontSize: 14 },
  card: {
    backgroundColor: colors.card,
    marginHorizontal: spacing.lg,
    marginTop: -40,
    borderRadius: radius.lg,
    padding: spacing.xl,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  title: { fontSize: 22, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 14, color: colors.muted, marginTop: 4, marginBottom: spacing.xl },
  label: { fontSize: 13, fontWeight: '700', color: colors.text, marginBottom: 6 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.bg,
  },
  // On web, drop the browser's focus outline: the row's border already shows focus.
  input: { flex: 1, paddingVertical: 12, marginLeft: 8, fontSize: 16, color: colors.text, ...(Platform.OS === 'web' && { outlineWidth: 0 }) },
  error: { color: colors.danger, fontSize: 13, marginTop: 4 },
  formError: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${colors.danger}12`,
    borderRadius: radius.sm,
    padding: spacing.sm,
    marginBottom: spacing.md,
  },
  link: { color: colors.primary, fontWeight: '700', fontSize: 14 },
  muted: { color: colors.muted, fontSize: 14 },
  switchRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: spacing.xl },
});
