/**
 * Tests for tablet breakpoint classification logic.
 * Verifies that breakpoint detection correctly identifies tablets vs phones
 * and compact vs regular iPad sizes.
 */

type ScaledSize = { width: number; height: number };
type TabletBreakpoint = {
  isTablet: boolean;
  isCompact: boolean;
  isRegular: boolean;
  isLandscape: boolean;
  dimensions: ScaledSize;
};

function classifyBreakpoint(window: ScaledSize): TabletBreakpoint {
  const { width, height } = window;
  const narrowDimension = Math.min(width, height);
  
  // iPad: min dimension >= 600 AND width >= 700
  const isTablet = narrowDimension >= 600 && width >= 700;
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

describe('Tablet breakpoint classification', () => {
  it('classifies iPhone portrait (320x568) as phone', () => {
    const bp = classifyBreakpoint({ width: 320, height: 568 });
    expect(bp.isTablet).toBe(false);
    expect(bp.isLandscape).toBe(false);
  });

  it('classifies iPhone landscape (932x430) as phone (not tablet)', () => {
    const bp = classifyBreakpoint({ width: 932, height: 430 });
    expect(bp.isTablet).toBe(false);
    expect(bp.isLandscape).toBe(true);
  });

  it('classifies iPad mini portrait (744x1133) as tablet', () => {
    const bp = classifyBreakpoint({ width: 744, height: 1133 });
    expect(bp.isTablet).toBe(true);
    expect(bp.isCompact).toBe(true);
    expect(bp.isRegular).toBe(false);
    expect(bp.isLandscape).toBe(false);
  });

  it('classifies 11" iPad portrait (834x1194) as compact tablet', () => {
    const bp = classifyBreakpoint({ width: 834, height: 1194 });
    expect(bp.isTablet).toBe(true);
    expect(bp.isCompact).toBe(true);
    expect(bp.isRegular).toBe(false);
    expect(bp.isLandscape).toBe(false);
  });

  it('classifies 11" iPad landscape (1194x834) as compact tablet', () => {
    const bp = classifyBreakpoint({ width: 1194, height: 834 });
    expect(bp.isTablet).toBe(true);
    expect(bp.isCompact).toBe(true);
    expect(bp.isRegular).toBe(false);
    expect(bp.isLandscape).toBe(true);
  });

  it('classifies 12.9" iPad portrait (1024x1366) as regular tablet', () => {
    const bp = classifyBreakpoint({ width: 1024, height: 1366 });
    expect(bp.isTablet).toBe(true);
    expect(bp.isCompact).toBe(false);
    expect(bp.isRegular).toBe(true);
    expect(bp.isLandscape).toBe(false);
  });

  it('classifies 12.9" iPad landscape (1366x1024) as regular tablet', () => {
    const bp = classifyBreakpoint({ width: 1366, height: 1024 });
    expect(bp.isTablet).toBe(true);
    expect(bp.isCompact).toBe(false);
    expect(bp.isRegular).toBe(true);
    expect(bp.isLandscape).toBe(true);
  });

  it('classifies 13" iPad portrait (1032x1376) as regular tablet', () => {
    const bp = classifyBreakpoint({ width: 1032, height: 1376 });
    expect(bp.isTablet).toBe(true);
    expect(bp.isCompact).toBe(false);
    expect(bp.isRegular).toBe(true);
    expect(bp.isLandscape).toBe(false);
  });

  it('classifies split view 320px width as phone (not tablet)', () => {
    const bp = classifyBreakpoint({ width: 320, height: 1194 });
    expect(bp.isTablet).toBe(false);
  });

  it('classifies split view 597px width as phone (< 700px wide)', () => {
    const bp = classifyBreakpoint({ width: 597, height: 1194 });
    expect(bp.isTablet).toBe(false);
  });

  it('classifies split view 700px width as tablet', () => {
    const bp = classifyBreakpoint({ width: 700, height: 1194 });
    expect(bp.isTablet).toBe(true);
    expect(bp.isCompact).toBe(true);
  });
});
