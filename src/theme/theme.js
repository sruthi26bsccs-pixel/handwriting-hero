/**
 * Handwriting Hero — Child-friendly design theme
 *
 * Calm, warm, colourful palette designed for readability and comfort
 * on both tablets and phones.
 */

export const colors = {
  // Surfaces
  background: '#F4F8FF',      // Soft sky-tinted off-white
  surface: '#FFFFFF',         // Cards, inputs, modals
  surfaceAlt: '#EBF2FC',      // Subtle grouped container tint
  canvasPaper: '#FFFDF7',     // Warm writing paper surface
  guideLine: '#C9DCF5',       // Lined-paper guides
  guideMidline: '#93C5FD',    // Dashed midline
  guideBaseline: '#3B82F6',   // Stronger baseline rule

  // Brand & primary actions
  primary: '#3B82F6',         // Calm friendly blue
  primaryDark: '#2563EB',     // Pressed / active state
  primarySoft: '#DBEAFE',     // Soft pill / highlight background
  secondary: '#14B8A6',       // Cheerful teal accent
  secondarySoft: '#CCFBF1',
  accent: '#F59E0B',          // Warm sunshine gold (stars, encouragement)
  accentSoft: '#FEF3C7',
  lavender: '#8B5CF6',        // Gentle purple accent for worksheets/creative tools
  lavenderSoft: '#EDE9FE',

  // Typography
  text: '#1E293B',            // Deep slate — high contrast, softer than pure black
  textSecondary: '#475569',   // Supporting copy
  textMuted: '#64748B',       // Hints, captions, placeholders
  textOnPrimary: '#FFFFFF',

  // Feedback states (gentle, clear, non-alarming)
  success: '#16A34A',
  successSoft: '#DCFCE7',
  warning: '#D97706',
  warningSoft: '#FEF3C7',
  error: '#DC2626',
  errorSoft: '#FEE2E2',

  // Writing ink & guides
  ink: '#1E3A8A',             // Calm fountain-pen navy
  ghostLetter: '#CBD5E1',     // Faint traceable letter
  startDot: '#16A34A',        // Green starting point dot
  arrowGuide: '#2563EB',      // Direction arrow guide

  // Borders & dividers
  border: '#CBD5E1',
  borderLight: '#E2E8F0',
  disabled: '#CBD5E1',
  disabledText: '#94A3B8',
  shadow: '#1E3A8A',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
};

export const radii = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
};

export const fontSizes = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
  hero: 34,
};

export const lineHeights = {
  xs: 16,
  sm: 20,
  md: 24,
  lg: 26,
  xl: 30,
  xxl: 36,
  hero: 42,
};

export const touchTargets = {
  min: 48,        // Minimum child-friendly tap height
  button: 54,     // Standard primary button height
  large: 64,      // Big playful action tiles
};

export const shadows = {
  card: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  soft: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  button: {
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 4,
  },
};

export const layout = {
  maxContentWidth: 860,
  maxFormWidth: 460,
};

const theme = {
  colors,
  spacing,
  radii,
  fontSizes,
  lineHeights,
  touchTargets,
  shadows,
  layout,
};

export default theme;
