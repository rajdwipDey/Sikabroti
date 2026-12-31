import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ImageBackground, Pressable, ScrollView, StyleSheet, Text, TextInput, View, ViewStyle } from 'react-native';
import { useI18n } from '../i18n';
import { colors, radius, shadow, spacing, themed } from '../theme';

export function Card({ children, style, onPress }: { children: React.ReactNode; style?: ViewStyle; onPress?: () => void }) {
  if (!onPress) return <View style={[styles.card, style]}>{children}</View>;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, style, pressed && { opacity: 0.85 }]}>
      {children}
    </Pressable>
  );
}

export function Badge({ label, color = colors.primary, filled }: { label: string; color?: string; filled?: boolean }) {
  return (
    <View style={[styles.badge, { backgroundColor: filled ? color : `${color}1A` }]}>
      <Text style={[styles.badgeText, { color: filled ? '#fff' : color }]}>{label}</Text>
    </View>
  );
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  disabled,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'success' | 'danger';
  icon?: keyof typeof Ionicons.glyphMap;
  disabled?: boolean;
  style?: ViewStyle;
}) {
  const bg = { primary: colors.primary, success: colors.success, danger: colors.danger, outline: 'transparent' }[variant];
  const fg = variant === 'outline' ? colors.primary : '#fff';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, borderColor: variant === 'outline' ? colors.primary : bg },
        (pressed || disabled) && { opacity: disabled ? 0.45 : 0.8 },
        style,
      ]}
    >
      {icon && <Ionicons name={icon} size={18} color={fg} style={{ marginRight: 6 }} />}
      <Text style={[styles.buttonText, { color: fg }]}>{title}</Text>
    </Pressable>
  );
}

export function SectionHeader({
  title,
  action,
  onAction,
  accent,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
  /** Optional section color: shows a small colored bar and tints the action link. */
  accent?: string;
}) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.row}>
        {accent && <View style={[styles.sectionAccent, { backgroundColor: accent }]} />}
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {action && (
        <Pressable onPress={onAction} hitSlop={8} style={accent ? [styles.sectionActionPill, { backgroundColor: `${accent}14` }] : undefined}>
          <Text style={[styles.sectionAction, accent ? { color: accent } : undefined]}>{action} ›</Text>
        </Pressable>
      )}
    </View>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  labels,
}: {
  options: T[];
  value: T;
  onChange: (v: T) => void;
  /** Display text per option (option values stay stable identifiers). */
  labels?: Record<T, string>;
}) {
  return (
    <View style={styles.segment}>
      {options.map((o) => (
        <Pressable key={o} onPress={() => onChange(o)} style={[styles.segmentItem, value === o && styles.segmentActive]}>
          <Text style={[styles.segmentText, value === o && { color: colors.text }]}>{labels?.[o] ?? o}</Text>
        </Pressable>
      ))}
    </View>
  );
}

/** Filter chips. 'All' and content names (subjects, document types) are shown in the current language. */
export function Chips({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
  const { t, tc } = useI18n();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll} contentContainerStyle={styles.chips}>
      {options.map((o) => (
        <Pressable key={o} onPress={() => onChange(o)} style={[styles.chip, value === o && styles.chipActive]}>
          <Text style={[styles.chipText, value === o && { color: colors.bg }]}>{o === 'All' ? t('all') : tc(o)}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

export function SearchBar({ value, onChangeText, placeholder }: { value: string; onChangeText: (t: string) => void; placeholder: string }) {
  return (
    <View style={styles.search}>
      <Ionicons name="search" size={18} color={colors.muted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        style={styles.searchInput}
        clearButtonMode="while-editing"
      />
    </View>
  );
}

export function Meta({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={styles.meta}>
      <Ionicons name={icon} size={14} color={colors.muted} />
      <Text style={styles.metaText}>{text}</Text>
    </View>
  );
}

export function ProgressBar({ value, color = colors.primary }: { value: number; color?: string }) {
  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${Math.min(100, Math.max(0, value * 100))}%`, backgroundColor: color }]} />
    </View>
  );
}

/**
 * Photo header for cards. `children` are laid over the image (badges, play button);
 * `shade` darkens it so white text and icons stay readable.
 */
export function Cover({
  uri,
  height = 140,
  fallback = colors.primary,
  shade,
  rounded,
  children,
}: {
  uri?: string;
  height?: number;
  fallback?: string;
  shade?: boolean;
  rounded?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <ImageBackground
      // No photo yet: only the fallback colour shows.
      source={uri ? { uri } : []}
      resizeMode="cover"
      style={[styles.cover, { height, backgroundColor: fallback }, rounded && { borderRadius: radius.md }]}
      imageStyle={rounded ? { borderRadius: radius.md } : undefined}
    >
      {shade && <View style={[StyleSheet.absoluteFill, styles.coverShade, rounded && { borderRadius: radius.md }]} />}
      {children}
    </ImageBackground>
  );
}

/** Video thumbnail: photo with a play button and duration, or a lock when not unlocked. */
export function VideoThumb({
  uri,
  fallback,
  duration,
  locked,
  height = 190,
  small,
}: {
  uri?: string;
  fallback?: string;
  duration: string;
  locked?: boolean;
  height?: number;
  /** Compact thumbnail for list rows: smaller button, rounded, no duration tag. */
  small?: boolean;
}) {
  const size = small ? 30 : 52;
  return (
    <Cover uri={uri} fallback={fallback} height={height} shade rounded={small}>
      <View style={[StyleSheet.absoluteFill, styles.centered]}>
        <View style={[styles.playButton, { width: size, height: size, borderRadius: size / 2 }]}>
          <Ionicons name={locked ? 'lock-closed' : 'play'} size={small ? 14 : 24} color={colors.primary} style={locked ? undefined : { marginLeft: small ? 2 : 3 }} />
        </View>
      </View>
      <View />
      {!small && (
        <View style={{ alignSelf: 'flex-end' }}>
          <PhotoTag label={duration} icon="time-outline" />
        </View>
      )}
    </Cover>
  );
}

/** Small white pill for text on top of a photo (e.g. a duration). */
export function PhotoTag({ label, icon }: { label: string; icon?: keyof typeof Ionicons.glyphMap }) {
  return (
    <View style={styles.photoTag}>
      {icon && <Ionicons name={icon} size={12} color="#101828" style={{ marginRight: 4 }} />}
      <Text style={styles.photoTagText}>{label}</Text>
    </View>
  );
}

export function Empty({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={styles.empty}>
      <Ionicons name={icon} size={42} color={colors.border} />
      <Text style={styles.emptyText}>{text}</Text>
    </View>
  );
}

export const styles = themed(() => ({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingBottom: 40 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    ...shadow(),
  },
  title: { fontSize: 16, fontWeight: '700', color: colors.text },
  subtitle: { fontSize: 13, color: colors.muted, marginTop: 2 },
  body: { fontSize: 14, color: colors.text, lineHeight: 21 },
  row: { flexDirection: 'row', alignItems: 'center' },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badge: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: radius.pill, alignSelf: 'flex-start' },
  badgeText: { fontSize: 11, fontWeight: '700' },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: radius.pill,
    borderWidth: 1.5,
  },
  buttonText: { fontSize: 15, fontWeight: '700' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.xl + spacing.sm, marginBottom: spacing.md },
  sectionTitle: { fontSize: 19, fontWeight: '800', color: colors.text, letterSpacing: -0.2 },
  sectionAction: { fontSize: 14, fontWeight: '600', color: colors.primary },
  sectionAccent: { width: 4, height: 20, borderRadius: 2, marginRight: spacing.sm },
  sectionActionPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
  segment: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  segmentItem: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: radius.md, backgroundColor: colors.cardAlt, borderWidth: 1, borderColor: colors.cardAlt },
  segmentActive: { backgroundColor: colors.card, borderColor: colors.text },
  segmentText: { fontWeight: '700', color: colors.muted },
  chipsScroll: { marginHorizontal: -spacing.lg, marginBottom: spacing.md, flexGrow: 0 },
  chips: { flexDirection: 'row', gap: 8, paddingHorizontal: spacing.lg },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: radius.pill, backgroundColor: colors.cardAlt },
  chipActive: { backgroundColor: colors.text },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.text },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardAlt,
    borderRadius: radius.pill,
    paddingHorizontal: 16,
    marginBottom: spacing.md,
  },
  searchInput: { flex: 1, paddingVertical: 12, marginLeft: 8, fontSize: 15, color: colors.text },
  meta: { flexDirection: 'row', alignItems: 'center', marginRight: 12, marginTop: 6 },
  metaText: { fontSize: 12, color: colors.muted, marginLeft: 4 },
  progressTrack: { height: 6, backgroundColor: colors.cardAlt, borderRadius: 3, overflow: 'hidden', marginTop: 8 },
  progressFill: { height: '100%', borderRadius: 3 },
  cover: { width: '100%', overflow: 'hidden', padding: spacing.sm, justifyContent: 'space-between' },
  coverShade: { backgroundColor: 'rgba(0, 0, 0, 0.25)' },
  centered: { alignItems: 'center', justifyContent: 'center' },
  playButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoTag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  photoTagText: { fontSize: 11, fontWeight: '700', color: '#101828' },
  empty: { alignItems: 'center', paddingVertical: 48 },
  emptyText: { color: colors.muted, marginTop: 8, fontSize: 14, textAlign: 'center' },
}));
