/**
 * useBreakpoint Hook
 * 
 * Custom hook for accessing breakpoint state in components
 * Wrapper around useBreakpointStore for convenience
 */

import { useBreakpointStore } from '@/stores/breakpointStore';
import type { Breakpoint } from '@/types';

export interface UseBreakpointReturn {
  currentWidth: number;
  currentBreakpoint: Breakpoint;
  isMobile: boolean;
  isTablet: boolean;
}

/**
 * Hook to access current breakpoint and responsive state
 * 
 * Usage:
 * const { currentBreakpoint, isMobile, isTablet } = useBreakpoint();
 * 
 * if (isMobile) {
 *   // Mobile layout
 * } else if (isTablet) {
 *   // Tablet layout
 * }
 */
export const useBreakpoint = (): UseBreakpointReturn => {
  const { currentWidth, currentBreakpoint, isMobile, isTablet } = useBreakpointStore();
  
  return {
    currentWidth,
    currentBreakpoint,
    isMobile,
    isTablet,
  };
};

export default useBreakpoint;
