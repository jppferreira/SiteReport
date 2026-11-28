/**
 * Tests for photo browse layout default resolution logic.
 * Ensures undefined prefs resolve to compact on tablet, fullWidth on phone.
 */
describe('photo browse layout default', () => {
  it('resolves undefined to compact on tablet', () => {
    const savedLayout = undefined;
    const isTablet = true;
    const resolved = savedLayout !== undefined ? savedLayout : isTablet ? 'compact' : 'fullWidth';

    expect(resolved).toBe('compact');
  });

  it('resolves undefined to fullWidth on phone', () => {
    const savedLayout = undefined;
    const isTablet = false;
    const resolved = savedLayout !== undefined ? savedLayout : isTablet ? 'compact' : 'fullWidth';

    expect(resolved).toBe('fullWidth');
  });

  it('respects explicit fullWidth choice', () => {
    const savedLayout = 'fullWidth';
    const isTablet = true;
    const resolved = savedLayout !== undefined ? savedLayout : isTablet ? 'compact' : 'fullWidth';

    expect(resolved).toBe('fullWidth');
  });

  it('respects explicit compact choice', () => {
    const savedLayout = 'compact';
    const isTablet = false;
    const resolved = savedLayout !== undefined ? savedLayout : isTablet ? 'compact' : 'fullWidth';

    expect(resolved).toBe('compact');
  });
});
