import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter, useSegments } from 'expo-router';
import React from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTabletBreakpoint } from '@/hooks/useTabletBreakpoint';
import { useI18n } from '@/i18n/useI18n';
import { useTheme } from '@/theme';
import { getLayoutTokens } from '@/theme/layoutTokens';

import { Text } from './Text';

type RailItem = {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconFocused: keyof typeof Ionicons.glyphMap;
  route: string;
};

/**
 * Leading rail/sidebar navigation for iPad. Replaces the PillTabBar on tablet
 * devices. Shows icon-only at 11″ portrait (80pt) and icons with labels at
 * 12.9″+ (88pt).
 *
 * Items: Jobs, Toolbox, My Account (Settings).
 */
export function TabletRail() {
  const { t } = useI18n();
  const { colors, spacing, radius } = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const segments = useSegments() as string[];
  const insets = useSafeAreaInsets();
  const breakpoint = useTabletBreakpoint();
  const layout = getLayoutTokens(breakpoint);

  const items: RailItem[] = [
    {
      key: 'jobs',
      label: t('tabs.jobs'),
      icon: 'briefcase-outline',
      iconFocused: 'briefcase',
      route: '/(tabs)/jobs',
    },
    {
      key: 'toolbox',
      label: t('tabs.toolbox'),
      icon: 'construct-outline',
      iconFocused: 'construct',
      route: '/(tabs)/toolbox',
    },
    {
      key: 'settings',
      label: t('rail.account'),
      icon: 'person-circle-outline',
      iconFocused: 'person-circle',
      route: '/(tabs)/settings',
    },
  ];

  // Determine which item is focused based on the current route.
  // For settings, check both /(tabs)/settings and /settings paths.
  const focusedKey = (() => {
    if (pathname.startsWith('/(tabs)/jobs') || pathname === '/') return 'jobs';
    if (pathname.startsWith('/(tabs)/toolbox') || pathname.startsWith('/tools')) return 'toolbox';
    if (pathname.startsWith('/(tabs)/settings') || pathname.startsWith('/settings')) return 'settings';
    // Check segments for nested routes
    if (segments.length > 0 && segments[0] === '(tabs)') {
      if (segments.length > 1) {
        if (segments[1] === 'jobs') return 'jobs';
        if (segments[1] === 'toolbox') return 'toolbox';
        if (segments[1] === 'settings') return 'settings';
      }
    }
    if (segments.length > 0) {
      if (segments[0] === 'settings') return 'settings';
      if (segments[0] === 'job' || segments[0] === 'document') return 'jobs';
    }
    return 'jobs'; // Default to jobs
  })();

  const showLabels = !breakpoint.isCompact || breakpoint.isLandscape;
  const railWidth = layout.rail;

  const accountFocused = focusedKey === 'settings';
  const accountIconName = accountFocused ? 'person-circle' : 'person-circle-outline';
  const accountTextColor = accountFocused ? colors.accent : colors.textSecondary;
  const accountBgColor = accountFocused ? colors.accentSoft : 'transparent';

  return (
    <View
      style={[
        styles.rail,
        {
          width: railWidth,
          backgroundColor: colors.surface,
          borderRightColor: colors.border,
          paddingTop: Math.max(spacing.md, insets.top),
          paddingBottom: Math.max(spacing.md, insets.bottom),
        },
      ]}
    >
      {/* TR Mark at top */}
      <View style={[styles.brandMark, { paddingHorizontal: spacing.sm, marginBottom: spacing.lg }]}>
        <Text
          variant="h3"
          color={colors.accent}
          style={{ fontWeight: '700', letterSpacing: -0.5 }}
        >
          TR
        </Text>
      </View>

      {/* Main navigation items */}
      <View style={styles.itemsContainer}>
        {items.slice(0, 2).map((item) => {
          const focused = focusedKey === item.key;
          const iconName = focused ? item.iconFocused : item.icon;
          const textColor = focused ? colors.accent : colors.textSecondary;
          const bgColor = focused ? colors.accentSoft : 'transparent';

          const handlePress = () => {
            if (item.route) {
              router.push(item.route as any);
            }
          };

          return (
            <Pressable
              key={item.key}
              onPress={handlePress}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={item.label}
              style={({ pressed }) => [
                styles.item,
                {
                  backgroundColor: bgColor,
                  borderRadius: radius.md,
                  paddingVertical: spacing.sm,
                  paddingHorizontal: showLabels ? spacing.sm : spacing.xs,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <Ionicons name={iconName} size={24} color={textColor} />
              {showLabels ? (
                <Text
                  variant="caption"
                  color={textColor}
                  numberOfLines={1}
                  style={{ marginTop: spacing.xxs, textAlign: 'center', fontSize: 11 }}
                >
                  {item.label}
                </Text>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      {/* Spacer to push account button to bottom */}
      <View style={{ flex: 1 }} />

      {/* Account button at bottom */}
      <View style={[styles.itemsContainer, { paddingTop: spacing.md }]}>
        <Pressable
          onPress={() => router.push('/(tabs)/settings' as any)}
          accessibilityRole="tab"
          accessibilityState={{ selected: accountFocused }}
          accessibilityLabel={t('settings.title')}
          style={({ pressed }) => [
            styles.item,
            {
              backgroundColor: accountBgColor,
              borderRadius: radius.md,
              paddingVertical: spacing.sm,
              paddingHorizontal: showLabels ? spacing.sm : spacing.xs,
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          <Ionicons name={accountIconName} size={24} color={accountTextColor} />
          {showLabels ? (
            <Text
              variant="caption"
              color={accountTextColor}
              numberOfLines={1}
              style={{ marginTop: spacing.xxs, textAlign: 'center', fontSize: 11 }}
            >
              {t('rail.account')}
            </Text>
          ) : null}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rail: {
    borderRightWidth: StyleSheet.hairlineWidth,
    ...Platform.select({
      web: {
        position: 'fixed' as any,
        left: 0,
        top: 0,
        bottom: 0,
        zIndex: 10,
      },
      default: {
        // On native, the rail is part of the flex layout
      },
    }),
  },
  brandMark: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
  },
  itemsContainer: {
    gap: 8,
    paddingHorizontal: 8,
  },
  item: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 60,
  },
});
