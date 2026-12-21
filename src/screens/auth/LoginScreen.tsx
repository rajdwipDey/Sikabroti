import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, Text, View } from 'react-native';
import { Button } from '../../components/ui';
import { AuthError, DEMO_STUDENT, isValidPhone, useAuth } from '../../context/AuthContext';
import { useI18n } from '../../i18n';
import { AuthStackParamList } from '../../navigation/types';
import { colors, spacing } from '../../theme';
import { AuthLayout, Field, FormError, s, useAuthErrorText } from './AuthForm';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const { t, num } = useI18n();
  const { login } = useAuth();
  const errorText = useAuthErrorText();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<AuthError | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (p = phone, pw = password) => {
    if (busy) return;
    setError(null);
    if (!isValidPhone(p)) return setError('phoneInvalid');
    setBusy(true);
    const res = await login(p, pw);
    setBusy(false);
    if (!res.ok) setError(res.error);
  };

  const forgot = () => {
    if (Platform.OS === 'web') window.alert(t('forgotPasswordHelp'));
    else Alert.alert(t('forgotPassword'), t('forgotPasswordHelp'));
  };

  return (
    <AuthLayout title={t('loginTitle')} subtitle={t('loginSubtitle')}>
      <FormError text={error && error !== 'phoneInvalid' ? errorText(error) : undefined} />
      <Field
        label={t('mobileNumber')}
        icon="call-outline"
        value={phone}
        onChangeText={setPhone}
        placeholder={t('mobilePlaceholder')}
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
        maxLength={17}
        returnKeyType="next"
        error={error === 'phoneInvalid' ? errorText(error) : undefined}
      />
      <Field
        label={t('password')}
        icon="lock-closed-outline"
        value={password}
        onChangeText={setPassword}
        placeholder={t('password')}
        password
        autoComplete="current-password"
        textContentType="password"
        autoCapitalize="none"
        returnKeyType="go"
        onSubmitEditing={() => submit()}
      />
      <Pressable onPress={forgot} hitSlop={8} style={{ alignSelf: 'flex-end', marginBottom: spacing.lg }}>
        <Text style={s.link}>{t('forgotPassword')}</Text>
      </Pressable>

      {busy ? (
        <ActivityIndicator size="large" color={colors.primary} style={{ paddingVertical: 6 }} />
      ) : (
        <Button title={t('signIn')} icon="log-in-outline" onPress={() => submit()} disabled={!phone || !password} />
      )}

      <View style={s.switchRow}>
        <Text style={s.muted}>{t('noAccount')}</Text>
        <Pressable onPress={() => navigation.navigate('Signup')} hitSlop={8}>
          <Text style={s.link}>{t('goToSignup')}</Text>
        </Pressable>
      </View>

      {/* Demo account, so the app can be tried without registering. Remove once real accounts exist. */}
      <View style={{ marginTop: spacing.xl, paddingTop: spacing.lg, borderTopWidth: 1, borderColor: colors.border, alignItems: 'center' }}>
        <Text style={[s.muted, { fontSize: 13 }]}>{t('demoLoginHint', { phone: num(DEMO_STUDENT.phone), password: DEMO_STUDENT.password })}</Text>
        <Pressable
          onPress={() => {
            setPhone(DEMO_STUDENT.phone);
            setPassword(DEMO_STUDENT.password);
            submit(DEMO_STUDENT.phone, DEMO_STUDENT.password);
          }}
          hitSlop={8}
          style={{ marginTop: 6 }}
        >
          <Text style={s.link}>{t('useDemo')}</Text>
        </Pressable>
      </View>
    </AuthLayout>
  );
}
