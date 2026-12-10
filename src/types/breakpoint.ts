/**
 * Responsive breakpoint types
 */

export type Breakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export const BREAKPOINT_VALUES: Record<Breakpoint, number> = {
  xs: 0,
  sm: 480,
  md: 768,
  lg: 1024,
  xl: 1280,
};

export const MOBILE_BREAKPOINTS: Breakpoint[] = ['xs', 'sm'];
export const TABLET_BREAKPOINTS: Breakpoint[] = ['md', 'lg', 'xl'];
