/**
 * Routes where the TabletRail sidebar should be visible on iPad.
 * Uses an allowlist approach: only these routes show the rail.
 * Note: usePathname() strips route groups, so '/jobs' matches '/(tabs)/jobs'
 */
const RAIL_ALLOWED_ROUTES = [
  '/jobs',
  '/toolbox',
  '/settings',
  '/job',
  '/document',
  '/tools',
  '/notifications',
] as const;

/**
 * Returns true if the TabletRail should be visible for the given pathname.
 * Hides the rail on onboarding, paywall, modals, and routes not in the allowlist.
 */
export function shouldShowTabletRail(pathname: string): boolean {
  // Hide rail on onboarding and paywall
  if (pathname.startsWith('/onboarding') || pathname.startsWith('/paywall')) {
    return false;
  }

  // Hide rail on index (splash/redirect)
  if (pathname === '/' || pathname === '/index') {
    return false;
  }

  // Check if pathname starts with any allowed route
  return RAIL_ALLOWED_ROUTES.some((route) => pathname.startsWith(route));
}

/**
 * Export for testing
 */
export const RAIL_ALLOWED_ROUTES_FOR_TEST = RAIL_ALLOWED_ROUTES;
