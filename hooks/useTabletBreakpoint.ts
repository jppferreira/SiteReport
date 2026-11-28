import { useEffect, useState } from 'react';
import { Dimensions, Platform, ScaledSize } from 'react-native';

/**
 * iPad breakpoint detection and size classification.
 *
 * Trade Report treats devices with:
 * - width >= 768 as tablet (matches iPad Mini 8.3″ portrait at 744pt × 1133pt)
 * - Compact: 11″ iPad (834pt narrow dimension)
 * - Regular: 12.9″ iPad (1024pt narrow dimension)
 *
 * To distinguish 11″ from 12.9″, we check the smaller dimension:
 * - 11″: 834×1194 (portrait/landscape)
 * - 12.9″: 1024×1366 (portrait/landscape)
 * - 11″ landscape (1194×834) is compact-landscape
 *
 * On web, the useragent Platform.isPad check won't work, so we rely on dimensions alone.
 */

export type TabletBreakpoint = {
  /** True when running on a tablet-sized device (width >= 768). */
  isTablet: boolean;
  /** True for 11″ or smaller iPad (narrow dimension < 1024). */
  isCompact: boolean;
  /** True for 12.9″ iPad (narrow dimension >= 1024). */
  isRegular: boolean;
  /** True when height < width (landscape orientation). */
  isLandscape: boolean;
  /** Current window dimensions. */
  dimensions: ScaledSize;
};

function classify(window: ScaledSize): TabletBreakpoint {
  const { width, height } = window;
  const narrowDimension = Math.min(width, height);
  
  // iPad: min dimension >= 600 AND width >= 700
  // This excludes iPhone landscape (932x430) but includes iPad mini portrait (744x1133)
  const isTablet = narrowDimension >= 600 && width >= 700;
  
  // Use the smaller dimension to determine device size class
  // This ensures 11″ landscape (1194×834) is classified as compact
  const isCompact = narrowDimension < 1024;
  const isRegular = narrowDimension >= 1024;
  const isLandscape = width > height;

  return {
    isTablet,
    isCompact,
    isRegular,
    isLandscape,
    dimensions: window,
  };
}

/**
 * Hook that returns the current tablet breakpoint state and updates on
 * orientation change or window resize.
 */
export function useTabletBreakpoint(): TabletBreakpoint {
  const [breakpoint, setBreakpoint] = useState(() => classify(Dimensions.get('window')));

  useEffect(() => {
    const handleChange = ({ window }: { window: ScaledSize }) => {
      setBreakpoint(classify(window));
    };

    const subscription = Dimensions.addEventListener('change', handleChange);
    return () => subscription.remove();
  }, []);

  return breakpoint;
}

/**
 * Returns true when the device is an iPad (iOS) or a tablet-sized screen (Android/Web).
 * Useful for one-time checks during render.
 * Aligns with the hook's rule: min(w,h) >= 600 AND width >= 700.
 */
export function isTabletDevice(): boolean {
  if (Platform.OS === 'ios' && Platform.isPad) return true;
  const { width, height } = Dimensions.get('window');
  const narrowDimension = Math.min(width, height);
  return narrowDimension >= 600 && width >= 700;
}
