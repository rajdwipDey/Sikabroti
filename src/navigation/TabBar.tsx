import { Ionicons } from '@expo/vector-icons';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useData } from '../context/DataContext';
import { classStatus } from '../data/classStatus';
import { useI18n } from '../i18n';
import { StringKey } from '../i18n/strings';
import { colors, shadow, themed } from '../theme';
import { useNow } from '../utils/useNow';
import { TabParamList } from './types';

const TABS: Record<keyof TabParamList, { label: StringKey; icon: [keyof typeof Ionicons.glyphMap, keyof typeof Ionicons.glyphMap] }> = {
  Home: { label: 'tabHome', icon: ['home', 'home-outline'] },
  Courses: { label: 'tabCourses', icon: ['school', 'school-outline'] },
  Live: { label: 'tabLive', icon: ['radio', 'radio'] },
  Recordings: { label: 'tabRecordings', icon: ['play-circle', 'play-circle-outline'] },
  Documents: { label: 'tabNotes', icon: ['book', 'book-outline'] },
};

/**
 * Floating bottom bar. Live classes sit in the middle as a raised round button, with a
 * badge counting the classes that are live right now.
 */
export default function TabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { t, num } = useI18n();
  const { liveClasses } = useData();
  const now = useNow();
  const liveNow = liveClasses.filter((c) => classStatus(c, now) === 'live').length;

  return (
    <View style={[s.wrap, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={s.bar}>
        {state.routes.map((route, index) => {
          const name = route.name as keyof TabParamList;
          const tab = TABS[name];
          const focused = state.index === index;
          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
          };
          const label = t(tab.label);

          if (name === 'Live') {
            return (
              <Pressable key={route.key} onPress={onPress} style={s.item} accessibilityRole="tab" accessibilityState={{ selected: focused }} accessibilityLabel={label}>
                <View style={[s.center, focused && s.centerFocused]}>
                  <Ionicons name="radio" size={26} color={colors.onPrimary} />
                  {liveNow > 0 && (
                    <View style={s.badge}>
                      <Text style={s.badgeText}>{num(liveNow)}</Text>
                    </View>
                  )}
                </View>
                <Text style={[s.label, focused && s.labelFocused]} numberOfLines={1}>{label}</Text>
              </Pressable>
            );
          }

          return (
            <Pressable key={route.key} onPress={onPress} style={s.item} accessibilityRole="tab" accessibilityState={{ selected: focused }} accessibilityLabel={label}>
              <View style={[s.iconWell, focused && s.iconWellFocused]}>
                <Ionicons name={tab.icon[focused ? 0 : 1]} size={22} color={focused ? colors.primary : colors.muted} />
              </View>
              <Text style={[s.label, focused && s.labelFocused]} numberOfLines={1}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const s = themed(() => ({
  wrap: { backgroundColor: colors.bg, paddingHorizontal: 12, paddingTop: 6 },
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: colors.card,
    borderRadius: 30,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow(),
  },
  item: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  iconWell: { width: 52, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  iconWellFocused: { backgroundColor: colors.primaryLight },
  label: { fontSize: 11, fontWeight: '600', color: colors.muted, marginTop: 3 },
  labelFocused: { color: colors.primary, fontWeight: '800' },
  center: {
    width: 58,
    height: 58,
    borderRadius: 29,
    marginTop: -30,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderWidth: 4,
    borderColor: colors.card,
    shadowColor: colors.primary,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  centerFocused: { backgroundColor: colors.accent },
  badge: {
    position: 'absolute',
    top: -6,
    right: -6,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: 10,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.card,
  },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '800' },
}));
