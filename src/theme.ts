/**
 * Brand palette: #004540 teal, #8c3c45 maroon, #063c72 navy, #58668d slate, #ffffff, #000000.
 * Light backgrounds and borders are pale tints of these. Green stays for "Join" / success.
 */
export const palette = {
  teal: '#004540',
  maroon: '#8c3c45',
  navy: '#063c72',
  slate: '#58668d',
  white: '#ffffff',
  black: '#000000',
};

export const colors = {
  primary: palette.teal,
  primaryLight: '#E3EEED',
  accent: palette.navy,
  success: '#10B981',
  danger: palette.maroon,
  bg: '#F4F6F9',
  card: palette.white,
  text: palette.black,
  muted: palette.slate,
  border: '#DFE3EB',
};

/**
 * One gentle color per app section, used for icons, tiles and section accents so each
 * area is easy to recognise. Use with low-alpha tints (e.g. `${color}14`) for backgrounds.
 */
export const sectionColors = {
  courses: palette.teal,
  batches: palette.navy,
  learning: palette.slate,
  live: palette.maroon,
  recordings: palette.teal,
  documents: palette.maroon,
  home: palette.navy,
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };
export const radius = { sm: 8, md: 12, lg: 16, pill: 999 };

// Prices, durations and dates are formatted per language by useI18n() in src/i18n.
