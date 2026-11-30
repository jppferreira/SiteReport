import { formatPence } from './pricing';

describe('formatPence', () => {
  it('formats zero', () => {
    expect(formatPence(0)).toBe('£0.00');
  });

  it('formats small amounts', () => {
    expect(formatPence(50)).toBe('£0.50');
    expect(formatPence(99)).toBe('£0.99');
  });

  it('formats pounds without thousands separator', () => {
    expect(formatPence(100)).toBe('£1.00');
    expect(formatPence(999_99)).toBe('£999.99');
  });

  it('formats pounds with thousands separator', () => {
    expect(formatPence(100000)).toBe('£1,000.00');
    expect(formatPence(885600)).toBe('£8,856.00');
    expect(formatPence(123456789)).toBe('£1,234,567.89');
  });

  it('formats negative amounts', () => {
    expect(formatPence(-100)).toBe('-£1.00');
    expect(formatPence(-885600)).toBe('-£8,856.00');
  });

  it('pads remainder with leading zero', () => {
    expect(formatPence(105)).toBe('£1.05');
    expect(formatPence(100001)).toBe('£1,000.01');
  });
});
