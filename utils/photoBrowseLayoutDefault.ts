import type { PhotoBrowseLayout } from '@/models';

/**
 * Resolves the photo browse layout preference.
 * Returns the saved preference if set, otherwise defaults based on device type.
 */
export function resolvePhotoBrowseLayout(
  savedLayout: PhotoBrowseLayout | undefined,
  isTablet: boolean
): PhotoBrowseLayout {
  if (savedLayout !== undefined) {
    return savedLayout;
  }
  return isTablet ? 'compact' : 'fullWidth';
}
