import { defaultLocale, type Locale } from '../i18n';

/** Flip to true when pages move under /<locale>/ (next migration step). */
export const LOCALE_PREFIX = false;

/** Site-relative URL for a path, always with a trailing slash (`trailingSlash: 'always'`). Fragments and queries are kept. */
export function url(path: string, locale: Locale = defaultLocale): string {
  const [pathname = '', rest = ''] = path.split(/(?=[?#])/, 2);
  const clean = `/${pathname.replace(/^\/+/, '')}`.replace(/\/*$/, '/');
  const prefixed = LOCALE_PREFIX ? `/${locale}${clean}` : clean;
  return prefixed + rest;
}
