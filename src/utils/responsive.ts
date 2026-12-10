/**
 * Responsive Utilities
 * 
 * Helper functions for responsive design calculations
 */

import type { Breakpoint } from '@/types';

export const BREAKPOINT_VALUES: Record<Breakpoint, number> = {
  xs: 0,
  sm: 480,
  md: 768,
  lg: 1024,
  xl: 1280,
};

/**
 * Mobile breakpoints
 */
export const MOBILE_BREAKPOINTS: Breakpoint[] = ['xs', 'sm'];

/**
 * Tablet breakpoints
 */
export const TABLET_BREAKPOINTS: Breakpoint[] = ['md', 'lg', 'xl'];

/**
 * Check if width matches or exceeds a breakpoint
 */
export const isBreakpointOrLarger = (width: number, breakpoint: Breakpoint): boolean => {
  return width >= BREAKPOINT_VALUES[breakpoint];
};

/**
 * Check if width is in mobile range
 */
export const isMobile = (width: number): boolean => {
  return width < BREAKPOINT_VALUES.md;
};

/**
 * Check if width is in tablet range
 */
export const isTablet = (width: number): boolean => {
  return width >= BREAKPOINT_VALUES.md;
};

/**
 * Get breakpoint name from width
 */
export const getBreakpointName = (width: number): Breakpoint => {
  if (width >= BREAKPOINT_VALUES.xl) return 'xl';
  if (width >= BREAKPOINT_VALUES.lg) return 'lg';
  if (width >= BREAKPOINT_VALUES.md) return 'md';
  if (width >= BREAKPOINT_VALUES.sm) return 'sm';
  return 'xs';
};

/**
 * Get responsive value based on breakpoint
 * Returns the value for the matched breakpoint or previous one
 * 
 * Usage:
 * const paddingMap = {
 *   xs: 8,
 *   md: 16,
 *   lg: 24,
 * };
 * const padding = getResponsiveValue(width, paddingMap);
 */
export const getResponsiveValue = <T,>(
  width: number,
  valueMap: Partial<Record<Breakpoint, T>>
): T | undefined => {
  const breakpoint = getBreakpointName(width);
  
  // Return value for current breakpoint or fall back to smaller breakpoints
  if (valueMap[breakpoint]) {
    return valueMap[breakpoint];
  }
  
  // Try to find a matching value in smaller breakpoints
  if (breakpoint === 'xl' || breakpoint === 'lg') {
    if (valueMap['md']) return valueMap['md'];
  }
  
  if (breakpoint === 'lg' || breakpoint === 'md' || breakpoint === 'sm') {
    if (valueMap['sm']) return valueMap['sm'];
  }
  
  if (valueMap['xs']) return valueMap['xs'];
  
  return undefined;
};

/**
 * Container query-style breakpoint
 * Returns responsive styles based on width
 */
export const getResponsiveStyles = (
  width: number,
  styles: Partial<Record<Breakpoint, Record<string, any>>>
): Record<string, any> => {
  const breakpoint = getBreakpointName(width);
  return styles[breakpoint] || {};
};

export default {
  BREAKPOINT_VALUES,
  MOBILE_BREAKPOINTS,
  TABLET_BREAKPOINTS,
  isBreakpointOrLarger,
  isMobile,
  isTablet,
  getBreakpointName,
  getResponsiveValue,
  getResponsiveStyles,
};
