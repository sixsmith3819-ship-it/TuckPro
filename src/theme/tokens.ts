/**
 * Theme Design Tokens
 * 
 * Centralized design system tokens for TuckPro Business Manager
 * Includes colors, typography, spacing, and breakpoints
 */

// ============================================================================
// COLOR PALETTE
// ============================================================================

export const colors = {
  // Primary palette (Business teal/green)
  primary: {
    50: '#E8F7F5',
    100: '#C4EDE8',
    500: '#14A085',
    600: '#0F8470',
    700: '#0A6B59',
    900: '#052F28',
  },

  // Semantic colors
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',

  // Neutral/gray palette
  gray: {
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    400: '#9CA3AF',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
  },

  // Backgrounds
  bg: {
    primary: '#FFFFFF',
    secondary: '#F9FAFB',
    tertiary: '#F3F4F6',
  },

  // Borders
  border: {
    light: '#E5E7EB',
    default: '#D1D5DB',
    dark: '#9CA3AF',
  },
};

// ============================================================================
// TYPOGRAPHY SYSTEM
// ============================================================================

export const typography = {
  h1: {
    fontSize: 32,
    fontWeight: '700' as const,
    lineHeight: 40,
    fontFamily: 'Roboto',
    letterSpacing: -0.5,
  },
  h2: {
    fontSize: 28,
    fontWeight: '700' as const,
    lineHeight: 36,
    fontFamily: 'Roboto',
    letterSpacing: -0.3,
  },
  h3: {
    fontSize: 24,
    fontWeight: '600' as const,
    lineHeight: 32,
    fontFamily: 'Roboto',
    letterSpacing: 0,
  },
  'body-lg': {
    fontSize: 18,
    fontWeight: '400' as const,
    lineHeight: 28,
    fontFamily: 'Roboto',
    letterSpacing: 0,
  },
  'body-md': {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 24,
    fontFamily: 'Roboto',
    letterSpacing: 0,
  },
  'body-sm': {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
    fontFamily: 'Roboto',
    letterSpacing: 0,
  },
  caption: {
    fontSize: 12,
    fontWeight: '500' as const,
    lineHeight: 16,
    fontFamily: 'Roboto',
    letterSpacing: 0.4,
  },
  'button': {
    fontSize: 16,
    fontWeight: '600' as const,
    lineHeight: 24,
    fontFamily: 'Roboto',
    letterSpacing: 0,
  },
};

// ============================================================================
// SPACING SCALE
// ============================================================================

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
};

// ============================================================================
// BREAKPOINTS
// ============================================================================

export const breakpoints = {
  xs: 0,
  sm: 480,
  md: 768,
  lg: 1024,
  xl: 1280,
};

// ============================================================================
// BORDER RADIUS
// ============================================================================

export const borderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
};

// ============================================================================
// SHADOWS
// ============================================================================

export const shadows = {
  sm: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 1.0,
    elevation: 1,
  },
  md: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  lg: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
};

// ============================================================================
// TRANSITION/ANIMATION TIMINGS
// ============================================================================

export const timings = {
  fast: 150,
  default: 300,
  slow: 500,
};

// ============================================================================
// Z-INDEX SCALE
// ============================================================================

export const zIndex = {
  hide: -1,
  base: 0,
  dropdown: 1000,
  sticky: 1020,
  fixed: 1030,
  backdrop: 1040,
  offcanvas: 1050,
  modal: 1060,
  popover: 1070,
  tooltip: 1080,
};

// ============================================================================
// EXPORT TYPES
// ============================================================================

export type Colors = typeof colors;
export type Typography = typeof typography;
export type Spacing = typeof spacing;
export type Breakpoints = typeof breakpoints;
export type BorderRadius = typeof borderRadius;
export type Shadows = typeof shadows;
export type Timings = typeof timings;
export type ZIndex = typeof zIndex;

export interface Theme {
  colors: Colors;
  typography: Typography;
  spacing: Spacing;
  breakpoints: Breakpoints;
  borderRadius: BorderRadius;
  shadows: Shadows;
  timings: Timings;
  zIndex: ZIndex;
}

export const theme: Theme = {
  colors,
  typography,
  spacing,
  breakpoints,
  borderRadius,
  shadows,
  timings,
  zIndex,
};

export default theme;
