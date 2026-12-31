import { StyleSheet } from 'react-native';

/** The style-object shape StyleSheet.create accepts (taken from its own signature). */
type Styles = Parameters<typeof StyleSheet.create>[0];

/**
 * Light and dark themes. Light is the default; the student picks one in Profile → Appearance.
 *
 * `colors` and `sectionColors` always hold the active theme's values. Components read them while
 * rendering, and module-level style sheets are made with `themed()`, which rebuilds them when the
 * theme changes. ThemeProvider (src/context/ThemeContext) re-renders the app after a switch.
 */
export type ThemeMode = 'light' | 'dark';

/** Fixed brand colours (from the logo: royal navy, gold, red). The same in both themes. */
export const palette = {
  navy: '#0B2A6F',
  royal: '#2F5BEA',
  indigo: '#4B3FE0',
  gold: '#F7B500',
  red: '#D7263D',
  slate: '#58668d',
  white: '#ffffff',
  black: '#000000',
};

type Colors = {
  primary: string;
  primaryLight: string;
  onPrimary: string;
  accent: string;
  gold: string;
  success: string;
  danger: string;
  bg: string;
  card: string;
  /** Second surface: inputs, chips, icon wells. */
  cardAlt: string;
  text: string;
  muted: string;
  border: string;
  shadow: string;
  heroStart: string;
  heroEnd: string;
};

const light: Colors = {
  primary: '#2F5BEA',
  primaryLight: '#E8EEFF',
  onPrimary: '#ffffff',
  accent: '#0B2A6F',
  gold: '#F7B500',
  success: '#12A15F',
  danger: '#D7263D',
  bg: '#F4F6FB',
  card: '#FFFFFF',
  cardAlt: '#EEF1F7',
  text: '#101828',
  muted: '#667085',
  border: '#E3E7EF',
  shadow: '#0B1736',
  heroStart: '#2F5BEA',
  heroEnd: '#5A3FE0',
};

const dark: Colors = {
  primary: '#5B82FF',
  primaryLight: '#1E2A4A',
  onPrimary: '#ffffff',
  accent: '#8FA8FF',
  gold: '#F9C53D',
  success: '#2CC97E',
  danger: '#FF5C6C',
  bg: '#121419',
  card: '#1D2027',
  cardAlt: '#272B34',
  text: '#F2F4F7',
  muted: '#98A2B3',
  border: '#2C313A',
  shadow: '#000000',
  heroStart: '#2D55D8',
  heroEnd: '#4F3AC9',
};

/** One colour per app section, for icons, tiles and accents. Use low-alpha tints (`${c}1A`) for backgrounds. */
type Sections = Record<'courses' | 'batches' | 'learning' | 'live' | 'recordings' | 'documents' | 'home', string>;

const lightSections: Sections = {
  courses: '#2F5BEA',
  batches: '#7A4DE0',
  learning: '#0E9384',
  live: '#D7263D',
  recordings: '#DC6803',
  documents: '#C11574',
  home: '#2F5BEA',
};

const darkSections: Sections = {
  courses: '#6E91FF',
  batches: '#A98BFF',
  learning: '#3CCBB9',
  live: '#FF6B7A',
  recordings: '#FFA54F',
  documents: '#FF7AB8',
  home: '#6E91FF',
};

export const colors: Colors = { ...light };
export const sectionColors: Sections = { ...lightSections };

let currentMode: ThemeMode = 'light';
let version = 0;

export const themeMode = () => currentMode;

/** Switches the live colour values. Call through ThemeProvider so the app re-renders. */
export function applyTheme(mode: ThemeMode) {
  if (mode === currentMode) return;
  currentMode = mode;
  Object.assign(colors, mode === 'dark' ? dark : light);
  Object.assign(sectionColors, mode === 'dark' ? darkSections : lightSections);
  version++;
}

/**
 * A style sheet that follows the theme: `make` reads `colors` and is re-run after a theme switch.
 * Use it like StyleSheet.create: `const s = themed(() => ({ box: { backgroundColor: colors.card } }))`.
 */
export function themed<T extends Styles>(make: () => T & Styles): T {
  let built: T | null = null;
  let builtFor = -1;
  const get = () => {
    if (builtFor !== version || !built) {
      built = StyleSheet.create(make()) as T;
      builtFor = version;
    }
    return built;
  };
  return new Proxy({} as T, {
    get: (_t, key) => get()[key as keyof T],
    has: (_t, key) => key in get(),
    ownKeys: () => Reflect.ownKeys(get()),
    getOwnPropertyDescriptor: (_t, key) => ({ ...Object.getOwnPropertyDescriptor(get(), key), configurable: true }),
  });
}

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };
export const radius = { sm: 10, md: 14, lg: 18, xl: 24, pill: 999 };

/** Soft card shadow, the same shape in both themes (dark mode leans on borders instead). */
export const shadow = () => ({
  shadowColor: colors.shadow,
  shadowOpacity: currentMode === 'dark' ? 0 : 0.06,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: currentMode === 'dark' ? 0 : 2,
});

// Prices, durations and dates are formatted per language by useI18n() in src/i18n.
