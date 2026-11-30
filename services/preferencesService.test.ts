import { normalizePhotoBrowseLayout } from '@/models';

describe('preferencesService photo layout normalization', () => {
  it('normalizePhotoBrowseLayout keeps undefined as undefined', () => {
    expect(normalizePhotoBrowseLayout(undefined)).toBeUndefined();
  });

  it('normalizePhotoBrowseLayout keeps null as undefined', () => {
    expect(normalizePhotoBrowseLayout(null)).toBeUndefined();
  });

  it('normalizePhotoBrowseLayout normalizes compact', () => {
    expect(normalizePhotoBrowseLayout('compact')).toBe('compact');
  });

  it('normalizePhotoBrowseLayout normalizes fullWidth', () => {
    expect(normalizePhotoBrowseLayout('fullWidth')).toBe('fullWidth');
  });

  it('normalizePhotoBrowseLayout normalizes unknown values to fullWidth', () => {
    expect(normalizePhotoBrowseLayout('invalid')).toBe('fullWidth');
  });
});
