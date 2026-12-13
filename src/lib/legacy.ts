import { url } from './url';

/**
 * Old (pre-/en/) root URLs are thin redirect pages generated from the same collections as the real pages.
 * They exist for every current page, not only those of the old Jekyll blog; scripts/check-urls.ts verifies the old ones.
 */
export function legacyTarget(legacyPath: string): string {
  return url(legacyPath);
}
