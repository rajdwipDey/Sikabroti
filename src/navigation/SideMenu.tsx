import { Ionicons } from '@expo/vector-icons';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import React, { useEffect, useState } from 'react';
import { Animated, Image, Modal, Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { Avatar, confirmLogout } from '../screens/ProfileScreen';
import { Lang, useI18n } from '../i18n';
import { colors, radius, sectionColors, spacing } from '../theme';
import { TabParamList } from './types';

const useNativeDriver = Platform.OS !== 'web';

/** Each section keeps its own color in the menu, matching the home page tiles. */
const routeColors: Record<keyof TabParamList, string> = {
  Home: sectionColors.home,
  Courses: sectionColors.courses,
  Live: sectionColors.live,
  Recordings: sectionColors.recordings,
  Documents: sectionColors.documents,
};

type Props = BottomTabBarProps & { open: boolean; onClose: () => void };

/**
 * Slide-in hamburger menu listing the app's main sections, with the language switch
 * at the bottom. It is rendered in place of the bottom tab bar, so it gets the
 * navigator's state and can switch sections.
 */
export default function SideMenu({ state, descriptors, navigation, open, onClose }: Props) {
  const { t } = useI18n();
  const { student, logout } = useAuth();
  const rootNav = useNavigation();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const menuWidth = Math.min(300, screenWidth * 0.8);
  const [progress] = useState(() => new Animated.Value(0));
  // Keep the modal mounted until the closing animation has finished.
  const [mounted, setMounted] = useState(open);

  if (open && !mounted) setMounted(true);

  useEffect(() => {
    Animated.timing(progress, { toValue: open ? 1 : 0, duration: 220, useNativeDriver }).start(({ finished }) => {
      if (finished && !open) setMounted(false);
    });
  }, [open, progress]);

  const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [menuWidth, 0] });

  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, { opacity: progress }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel={t('closeMenu')} />
      </Animated.View>

      <Animated.View
        style={[
          styles.panel,
          { width: menuWidth, paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.lg },
          { transform: [{ translateX }] },
        ]}
      >
        <View style={styles.brand}>
          <Image source={require('../../assets/logo.png')} style={styles.brandLogo} />
          <View style={{ flex: 1 }}>
            <Text style={styles.brandName}>{t('appName')}</Text>
            <Text style={styles.brandTagline}>{t('tagline')}</Text>
          </View>
        </View>

        {student && (
          <Pressable
            onPress={() => {
              onClose();
              rootNav.navigate('Profile');
            }}
            accessibilityRole="button"
            accessibilityLabel={t('navProfile')}
            style={({ pressed }) => [styles.studentCard, pressed && styles.itemPressed]}
          >
            <Avatar name={student.name} size={44} />
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <Text style={styles.studentName} numberOfLines={1}>{student.name}</Text>
              <Text style={styles.studentLink}>{t('navProfile')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </Pressable>
        )}

        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const focused = state.index === index;
          const tint = routeColors[route.name as keyof TabParamList] ?? colors.primary;
          const label = typeof options.tabBarLabel === 'string' ? options.tabBarLabel : options.title ?? route.name;

          const onPress = () => {
            onClose();
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="menuitem"
              accessibilityState={{ selected: focused }}
              style={({ pressed }) => [styles.item, focused && { backgroundColor: `${tint}14` }, pressed && styles.itemPressed]}
            >
              <View style={[styles.itemIcon, { backgroundColor: `${tint}1F` }]}>
                {options.tabBarIcon?.({ focused, color: tint, size: 20 })}
              </View>
              <Text style={[styles.itemLabel, focused && { color: tint, fontWeight: '700' }]}>{label}</Text>
            </Pressable>
          );
        })}

        <View style={styles.languageBox}>
          <View style={[styles.row, { marginBottom: spacing.sm }]}>
            <Ionicons name="language" size={18} color={colors.muted} />
            <Text style={styles.languageTitle}>{t('language')} / Language</Text>
          </View>
          <LanguageSwitch />
          <Pressable
            onPress={() => {
              onClose();
              confirmLogout(t, logout);
            }}
            accessibilityRole="button"
            style={({ pressed }) => [styles.logout, pressed && styles.itemPressed]}
          >
            <Ionicons name="log-out-outline" size={20} color={colors.danger} />
            <Text style={styles.logoutText}>{t('logout')}</Text>
          </Pressable>
        </View>
      </Animated.View>
    </Modal>
  );
}

const LANGS: { id: Lang; label: string }[] = [
  { id: 'bn', label: 'বাংলা' },
  { id: 'en', label: 'English' },
];

/** Two-option switch: বাংলা | English. Each option is written in its own language. */
export function LanguageSwitch() {
  const { lang, setLang } = useI18n();
  return (
    <View style={styles.switch} accessibilityRole="radiogroup">
      {LANGS.map((l) => {
        const active = lang === l.id;
        return (
          <Pressable
            key={l.id}
            onPress={() => setLang(l.id)}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            style={[styles.switchItem, active && styles.switchItemActive]}
          >
            <Text style={[styles.switchText, active && styles.switchTextActive]}>{l.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Header buttons: a one-tap language toggle (shows the other language) and the ☰ menu. */
export function HeaderActions({ onMenu }: { onMenu?: () => void }) {
  const { lang, setLang, t } = useI18n();
  const other = LANGS.find((l) => l.id !== lang)!;
  return (
    <View style={[styles.row, { marginRight: spacing.lg, gap: spacing.md }]}>
      <Pressable
        onPress={() => setLang(other.id)}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={t('switchLanguage')}
        style={({ pressed }) => [styles.langPill, pressed && { opacity: 0.6 }]}
      >
        <Ionicons name="language" size={15} color={colors.primary} />
        <Text style={styles.langPillText}>{other.label}</Text>
      </Pressable>
      {onMenu && (
      <Pressable
        onPress={onMenu}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel={t('openMenu')}
        style={({ pressed }) => pressed && { opacity: 0.5 }}
      >
        <Ionicons name="menu" size={26} color={colors.text} />
      </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  backdrop: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  panel: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    backgroundColor: colors.card,
    paddingHorizontal: spacing.md,
    gap: spacing.xs,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xl,
    marginBottom: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  brandLogo: { width: 56, height: 56 },
  brandName: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.primary,
  },
  brandTagline: {
    marginTop: 2,
    fontSize: 13,
    color: colors.muted,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  itemIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemPressed: {
    opacity: 0.6,
  },
  itemLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
  },
  studentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.sm,
    marginBottom: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.bg,
  },
  studentName: { fontSize: 16, fontWeight: '700', color: colors.text },
  studentLink: { fontSize: 13, color: colors.primary, fontWeight: '600', marginTop: 2 },
  logout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
    paddingVertical: spacing.sm,
  },
  logoutText: { fontSize: 15, fontWeight: '700', color: colors.danger },
  languageBox: {
    marginTop: 'auto',
    paddingTop: spacing.lg,
    paddingHorizontal: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  languageTitle: {
    marginLeft: 6,
    fontSize: 13,
    fontWeight: '600',
    color: colors.muted,
  },
  switch: {
    flexDirection: 'row',
    backgroundColor: colors.bg,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: 3,
  },
  switchItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: radius.pill,
  },
  switchItemActive: {
    backgroundColor: colors.primary,
  },
  switchText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  switchTextActive: {
    color: '#fff',
  },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryLight,
  },
  langPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
  },
});
