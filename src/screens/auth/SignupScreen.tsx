import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Button } from '../../components/ui';
import { AuthError, isValidEmail, isValidPhone, MIN_PASSWORD, useAuth } from '../../context/AuthContext';
import { useI18n } from '../../i18n';
import { AuthStackParamList } from '../../navigation/types';
import { colors } from '../../theme';
import { AuthLayout, Field, FormError, s, useAuthErrorText } from './AuthForm';

type Props = NativeStackScreenProps<AuthStackParamList, 'Signup'>;
type FieldName = 'name' | 'email' | 'phone' | 'password' | 'confirm';
type Errors = Partial<Record<FieldName, AuthError | 'passwordMismatch'>>;

export default function SignupScreen({ navigation }: Props) {
  const { t } = useI18n();
  const { signup } = useAuth();
  const errorText = useAuthErrorText();
  const [form, setForm] = useState({ name: '', phone: '', email: '', className: '', password: '', confirm: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<AuthError | null>(null);
  const [busy, setBusy] = useState(false);

  const set = (k: keyof typeof form) => (v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k as FieldName]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const validate = (): Errors => {
    const e: Errors = {};
    if (!form.name.trim()) e.name = 'nameRequired';
    if (!isValidEmail(form.email)) e.email = 'emailInvalid';
    if (form.phone.trim() && !isValidPhone(form.phone)) e.phone = 'phoneInvalid';
    if (form.password.length < MIN_PASSWORD) e.password = 'passwordShort';
    else if (form.password !== form.confirm) e.confirm = 'passwordMismatch';
    return e;
  };

  const submit = async () => {
    if (busy) return;
    setFormError(null);
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    const res = await signup({ name: form.name, phone: form.phone, email: form.email, className: form.className, password: form.password });
    setBusy(false);
    if (!res.ok) setFormError(res.error);
  };

  const err = (k: FieldName) => (errors[k] ? errorText(errors[k]!) : undefined);

  return (
    <AuthLayout title={t('signupTitle')} subtitle={t('signupSubtitle')}>
      <FormError text={formError ? errorText(formError) : undefined} />
      <Field label={t('fullName')} icon="person-outline" value={form.name} onChangeText={set('name')} placeholder={t('fullNamePlaceholder')} autoComplete="name" textContentType="name" autoCapitalize="words" error={err('name')} />
      <Field label={t('email')} icon="mail-outline" value={form.email} onChangeText={set('email')} placeholder={t('emailPlaceholder')} keyboardType="email-address" autoComplete="email" textContentType="emailAddress" autoCapitalize="none" autoCorrect={false} error={err('email')} />
      <Field label={t('mobileOptional')} icon="call-outline" value={form.phone} onChangeText={set('phone')} placeholder={t('mobilePlaceholder')} keyboardType="phone-pad" autoComplete="tel" textContentType="telephoneNumber" maxLength={17} error={err('phone')} />
      <Field label={t('studentClass')} icon="ribbon-outline" value={form.className} onChangeText={set('className')} placeholder={t('studentClassPlaceholder')} />
      <Field label={t('password')} icon="lock-closed-outline" value={form.password} onChangeText={set('password')} placeholder={t('passwordPlaceholder', { n: MIN_PASSWORD })} password autoComplete="new-password" textContentType="newPassword" autoCapitalize="none" error={err('password')} />
      <Field label={t('confirmPassword')} icon="lock-closed-outline" value={form.confirm} onChangeText={set('confirm')} placeholder={t('confirmPassword')} password autoComplete="new-password" textContentType="newPassword" autoCapitalize="none" returnKeyType="go" onSubmitEditing={submit} error={err('confirm')} />

      {busy ? (
        <ActivityIndicator size="large" color={colors.primary} style={{ paddingVertical: 6 }} />
      ) : (
        <Button title={t('signUp')} icon="person-add-outline" onPress={submit} style={{ marginTop: 4 }} />
      )}

      <View style={s.switchRow}>
        <Text style={s.muted}>{t('haveAccount')}</Text>
        <Pressable onPress={() => navigation.navigate('Login')} hitSlop={8}>
          <Text style={s.link}>{t('goToLogin')}</Text>
        </Pressable>
      </View>
    </AuthLayout>
  );
}
