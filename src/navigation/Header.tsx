import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Lang, useI18n } from '../i18n';
import { Avatar } from '../screens/ProfileScreen';
import { colors, radius, spacing, themed, ThemeMode } from '../theme';

/**
 * Top bar of the main tabs: logo and app name on Home, the section title elsewhere;
 * search and the student's avatar (→ profile) on the right.
 */
export function AppHeader({ title, home }: { title: string; home?: boolean }) {
  const insets = useSafeAreaInsets();
  const nav = useNavigation();
  const { t } = useI18n();
  const { student } = useAuth();
  return (
    <View style={[s.header, { paddingTop: insets.top + spacing.sm }]}>
      {home ? (
        <View style={[s.row, { flex: 1, gap: spacing.sm }]}>
          <Image source={require('../../assets/logo.png')} style={s.logo} />
          <Text style={s.brand} numberOfLines={1}>{t('appName')}</Text>
        </View>
      ) : (
        <Text style={s.title} numberOfLines={1}>{title}</Text>
      )}
      <View style={[s.row, { gap: spacing.sm }]}>
        <Pressable
          onPress={() => nav.navigate('Tabs', { screen: 'Courses' })}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={t('search')}
          style={({ pressed }) => [s.iconButton, pressed && { opacity: 0.6 }]}
        >
          <Ionicons name="search" size={20} color={colors.text} />
        </Pressable>
        <Pressable
          onPress={() => nav.navigate('Profile')}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={t('navProfile')}
          style={({ pressed }) => pressed && { opacity: 0.6 }}
        >
          <Avatar name={student?.name ?? ''} size={38} />
        </Pressable>
      </View>
    </View>
  );
}

const LANGS: { id: Lang; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'bn', label: 'বাংলা' },
];

/** Two-option switch, each option written in its own language. */
export function LanguageSwitch() {
  const { lang, setLang } = useI18n();
  return (
    <Switch
      options={LANGS.map((l) => ({ id: l.id, label: l.label }))}
      value={lang}
      onChange={(id) => setLang(id as Lang)}
    />
  );
}

/** Light | Dark. */
export function ThemeSwitch() {
  const { mode, setMode } = useTheme();
  const { t } = useI18n();
  return (
    <Switch
      options={[
        { id: 'light', label: t('themeLight'), icon: 'sunny-outline' },
        { id: 'dark', label: t('themeDark'), icon: 'moon-outline' },
      ]}
      value={mode}
      onChange={(id) => setMode(id as ThemeMode)}
    />
  );
}

function Switch({
  options,
  value,
  onChange,
}: {
  options: { id: string; label: string; icon?: keyof typeof Ionicons.glyphMap }[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <View style={s.switch} accessibilityRole="radiogroup">
      {options.map((o) => {
        const active = value === o.id;
        return (
          <Pressable
            key={o.id}
            onPress={() => onChange(o.id)}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            style={[s.switchItem, active && s.switchItemActive]}
          >
            {o.icon && <Ionicons name={o.icon} size={16} color={active ? colors.onPrimary : colors.muted} style={{ marginRight: 6 }} />}
            <Text style={[s.switchText, active && s.switchTextActive]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** One-tap language toggle (shows the other language), for the sign-in screens. */
export function HeaderActions() {
  const { lang, setLang, t } = useI18n();
  const other = LANGS.find((l) => l.id !== lang)!;
  return (
    <Pressable
      onPress={() => setLang(other.id)}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={t('switchLanguage')}
      style={({ pressed }) => [s.langPill, pressed && { opacity: 0.6 }]}
    >
      <Ionicons name="language" size={15} color={colors.primary} />
      <Text style={s.langPillText}>{other.label}</Text>
    </Pressable>
  );
}

const s = themed(() => ({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    backgroundColor: colors.bg,
    gap: spacing.md,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  logo: { width: 38, height: 38 },
  brand: { fontSize: 21, fontWeight: '800', color: colors.text, letterSpacing: -0.3, flexShrink: 1 },
  title: { flex: 1, fontSize: 22, fontWeight: '800', color: colors.text, letterSpacing: -0.3 },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.cardAlt,
  },
  switch: { flexDirection: 'row', backgroundColor: colors.cardAlt, borderRadius: radius.pill, padding: 4 },
  switchItem: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 9, borderRadius: radius.pill },
  switchItemActive: { backgroundColor: colors.primary },
  switchText: { fontSize: 14, fontWeight: '700', color: colors.muted },
  switchTextActive: { color: colors.onPrimary },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
  },
  langPillText: { fontSize: 13, fontWeight: '700', color: colors.primary },
}));
