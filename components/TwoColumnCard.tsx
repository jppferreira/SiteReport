import React, { type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTabletBreakpoint } from '@/hooks/useTabletBreakpoint';
import { useTheme } from '@/theme';
import { getLayoutTokens } from '@/theme/layoutTokens';

type TwoColumnCardProps = {
  /** Left column content. */
  left: ReactNode;
  /** Right column content. */
  right: ReactNode;
  /** Optional testID. */
  testID?: string;
};

/**
 * Two-column card layout for iPad (both portrait and landscape). On phone,
 * stacks vertically.
 *
 * Used for: Branding, Paywall.
 */
export function TwoColumnCard({ left, right, testID }: TwoColumnCardProps) {
  const { spacing } = useTheme();
  const breakpoint = useTabletBreakpoint();
  const layout = getLayoutTokens(breakpoint);

  if (!breakpoint.isTablet) {
    // Phone: stack vertically
    return (
      <View testID={testID} style={{ flex: 1, gap: spacing.xl }}>
        {left}
        {right}
      </View>
    );
  }

  // iPad (both portrait and landscape): two columns
  return (
    <View testID={testID} style={[styles.row, { gap: layout.panePadding }]}>
      <View style={styles.column}>{left}</View>
      <View style={styles.column}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flex: 1,
  },
  column: {
    flex: 1,
  },
});
