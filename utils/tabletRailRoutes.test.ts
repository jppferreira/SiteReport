import { shouldShowTabletRail } from './tabletRailRoutes';

describe('shouldShowTabletRail', () => {
  it('shows rail on main app routes', () => {
    expect(shouldShowTabletRail('/(tabs)/jobs')).toBe(true);
    expect(shouldShowTabletRail('/(tabs)/toolbox')).toBe(true);
    expect(shouldShowTabletRail('/(tabs)/settings')).toBe(true);
    expect(shouldShowTabletRail('/job/abc123')).toBe(true);
    expect(shouldShowTabletRail('/job/abc123/preview')).toBe(true);
    expect(shouldShowTabletRail('/document/xyz789')).toBe(true);
    expect(shouldShowTabletRail('/notifications')).toBe(true);
    expect(shouldShowTabletRail('/settings/branding')).toBe(true);
  });

  it('hides rail on onboarding', () => {
    expect(shouldShowTabletRail('/onboarding')).toBe(false);
    expect(shouldShowTabletRail('/onboarding/profile')).toBe(false);
    expect(shouldShowTabletRail('/onboarding/privacy')).toBe(false);
  });

  it('hides rail on paywall', () => {
    expect(shouldShowTabletRail('/paywall')).toBe(false);
  });

  it('hides rail on index/splash', () => {
    expect(shouldShowTabletRail('/')).toBe(false);
    expect(shouldShowTabletRail('/index')).toBe(false);
  });

  it('hides rail on routes not in allowlist', () => {
    expect(shouldShowTabletRail('/unknown')).toBe(false);
    expect(shouldShowTabletRail('/debug')).toBe(false);
  });
});
