/**
 * Breakpoint Store
 * 
 * Zustand store for managing responsive breakpoint state
 * Tracks screen dimensions and calculates current breakpoint
 * Provides useBreakpoint hook for components
 */

import { create } from 'zustand';
import { Dimensions } from 'react-native';
import type { Breakpoint } from '@/types';

export type BreakpointStoreState = {
  currentWidth: number;
  currentBreakpoint: Breakpoint;
  isMobile: boolean;
  isTablet: boolean;
  
  updateDimensions: (width: number) => void;
  setBreakpoint: (width: number) => void;
};

// Breakpoint boundaries (pixels)
const BREAKPOINTS = {
  xs: 0,
  sm: 480,
  md: 768,
  lg: 1024,
  xl: 1280,
};

/**
 * Determine breakpoint from width
 * Returns the matching breakpoint for a given width
 */
const getBreakpointFromWidth = (width: number): Breakpoint => {
  if (width >= BREAKPOINTS.xl) return 'xl';
  if (width >= BREAKPOINTS.lg) return 'lg';
  if (width >= BREAKPOINTS.md) return 'md';
  if (width >= BREAKPOINTS.sm) return 'sm';
  return 'xs';
};

/**
 * Check if breakpoint is mobile (xs or sm)
 */
const isMobileBreakpoint = (breakpoint: Breakpoint): boolean => {
  return breakpoint === 'xs' || breakpoint === 'sm';
};

/**
 * Check if breakpoint is tablet (md, lg, or xl)
 */
const isTabletBreakpoint = (breakpoint: Breakpoint): boolean => {
  return breakpoint === 'md' || breakpoint === 'lg' || breakpoint === 'xl';
};

// Get initial dimensions
const { width: initialWidth } = Dimensions.get('window');
const initialBreakpoint = getBreakpointFromWidth(initialWidth);

/**
 * Create Zustand breakpoint store
 */
export const useBreakpointStore = create<BreakpointStoreState>((set) => ({
  currentWidth: initialWidth,
  currentBreakpoint: initialBreakpoint,
  isMobile: isMobileBreakpoint(initialBreakpoint),
  isTablet: isTabletBreakpoint(initialBreakpoint),

  /**
   * Update store with new width
   */
  updateDimensions: (width: number) => {
    const breakpoint = getBreakpointFromWidth(width);
    set({
      currentWidth: width,
      currentBreakpoint: breakpoint,
      isMobile: isMobileBreakpoint(breakpoint),
      isTablet: isTabletBreakpoint(breakpoint),
    });
  },

  /**
   * Alias for updateDimensions
   */
  setBreakpoint: (width: number) => {
    const breakpoint = getBreakpointFromWidth(width);
    set({
      currentWidth: width,
      currentBreakpoint: breakpoint,
      isMobile: isMobileBreakpoint(breakpoint),
      isTablet: isTabletBreakpoint(breakpoint),
    });
  },
}));

/**
 * Hook for components to access breakpoint state
 * Usage: const { currentBreakpoint, isMobile } = useBreakpoint();
 */
export const useBreakpoint = () => {
  return useBreakpointStore();
};

/**
 * Initialize dimension listener
 * Call this once in App component to listen for screen size changes
 */
export const initializeBreakpointListener = () => {
  const handleDimensionsChange = ({ window }: { window: { width: number; height: number } }) => {
    useBreakpointStore.getState().updateDimensions(window.width);
  };

  const subscription = Dimensions.addEventListener('change', handleDimensionsChange);
  
  // Return unsubscribe function for cleanup
  return () => {
    subscription?.remove();
  };
};

export default useBreakpoint;
