import { resolvePhotoBrowseLayout } from './photoBrowseLayoutDefault';

describe('resolvePhotoBrowseLayout', () => {
  it('resolves undefined to compact on tablet', () => {
    expect(resolvePhotoBrowseLayout(undefined, true)).toBe('compact');
  });

  it('resolves undefined to fullWidth on phone', () => {
    expect(resolvePhotoBrowseLayout(undefined, false)).toBe('fullWidth');
  });

  it('respects explicit fullWidth choice on tablet', () => {
    expect(resolvePhotoBrowseLayout('fullWidth', true)).toBe('fullWidth');
  });

  it('respects explicit compact choice on phone', () => {
    expect(resolvePhotoBrowseLayout('compact', false)).toBe('compact');
  });
});
