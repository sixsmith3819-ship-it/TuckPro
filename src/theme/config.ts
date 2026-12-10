/**
 * Theme Configuration and Hooks
 * 
 * Exports Tailwind/NativeWind configuration and useTheme hook
 * for components to access theme values
 */

import { theme } from './tokens';
import type { Theme } from './tokens';

// ============================================================================
// TAILWIND CONFIGURATION EXPORT
// ============================================================================

export const tailwindConfig = {
  theme: {
    extend: {
      colors: {
        // Primary palette
        primary: {
          50: theme.colors.primary[50],
          100: theme.colors.primary[100],
          500: theme.colors.primary[500],
          600: theme.colors.primary[600],
          700: theme.colors.primary[700],
          900: theme.colors.primary[900],
        },
        // Semantic colors
        success: theme.colors.success,
        warning: theme.colors.warning,
        error: theme.colors.error,
        info: theme.colors.info,
        // Gray palette
        gray: theme.colors.gray,
      },
      spacing: {
        'xs': 'theme.spacing.xs',
        'sm': 'theme.spacing.sm',
        'md': 'theme.spacing.md',
        'lg': 'theme.spacing.lg',
        'xl': 'theme.spacing.xl',
        '2xl': 'theme.spacing.2xl',
        '3xl': 'theme.spacing.3xl',
      },
      screens: {
        'xs': 'theme.breakpoints.xs',
        'sm': 'theme.breakpoints.sm',
        'md': 'theme.breakpoints.md',
        'lg': 'theme.breakpoints.lg',
        'xl': 'theme.breakpoints.xl',
      },
      fontSize: {
        'h1': [
          '\px',
          {
            lineHeight: '\px',
            fontWeight: theme.typography.h1.fontWeight,
          },
        ],
        'h2': [
          '\px',
          {
            lineHeight: '\px',
            fontWeight: theme.typography.h2.fontWeight,
          },
        ],
        'h3': [
          '\px',
          {
            lineHeight: '\px',
            fontWeight: theme.typography.h3.fontWeight,
          },
        ],
        'body-lg': [
          '\px',
          {
            lineHeight: '\px',
            fontWeight: theme.typography['body-lg'].fontWeight,
          },
        ],
        'body-md': [
          '\px',
          {
            lineHeight: '\px',
            fontWeight: theme.typography['body-md'].fontWeight,
          },
        ],
        'body-sm': [
          '\px',
          {
            lineHeight: '\px',
            fontWeight: theme.typography['body-sm'].fontWeight,
          },
        ],
        'caption': [
          '\px',
          {
            lineHeight: '\px',
            fontWeight: theme.typography.caption.fontWeight,
          },
        ],
      },
      borderRadius: {
        'xs': '\px',
        'sm': '\px',
        'md': '\px',
        'lg': '\px',
        'xl': '\px',
        'full': '\px',
      },
    },
  },
};

// ============================================================================
// USE THEME HOOK
// ============================================================================

/**
 * Custom hook to access theme values in components
 * 
 * Usage:
 * const themeValues = useTheme();
 * const primaryColor = themeValues.colors.primary[500];
 */
export function useTheme(): Theme {
  return theme;
}

// ============================================================================
// THEME UTILITIES
// ============================================================================

/**
 * Get spacing value by key
 */
export function getSpacing(key: keyof typeof theme.spacing): number {
  return theme.spacing[key];
}

/**
 * Get color by path (e.g., 'primary.500', 'gray.800')
 */
export function getColor(path: string): string | undefined {
  const parts = path.split('.');
  let current: any = theme.colors;
  for (const part of parts) {
    current = current?.[part];
  }
  return current;
}

/**
 * Get breakpoint value by name
 */
export function getBreakpoint(name: keyof typeof theme.breakpoints): number {
  return theme.breakpoints[name];
}

/**
 * Check if screen width matches or exceeds breakpoint
 */
export function isBreakpointOrLarger(width: number, breakpoint: keyof typeof theme.breakpoints): boolean {
  return width >= theme.breakpoints[breakpoint];
}

export default useTheme;
