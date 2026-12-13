import { legacyUrls } from '../data/legacy-urls';
import { defaultLocale, type Locale } from '../i18n';

/** Site-relative URL for a path under `/<locale>/`, always with a trailing slash (`trailingSlash: 'always'`). Fragments and queries are kept. */
export function url(path: string, locale: Locale = defaultLocale): string {
  const i = path.search(/[?#]/);
  const pathname = i === -1 ? path : path.slice(0, i);
  const rest = i === -1 ? '' : path.slice(i);
  const clean = `/${pathname.replace(/^\/+/, '')}`.replace(/\/*$/, '/');
  return `/${locale}${clean}${rest}`;
}

/** Strips the locale prefix: `/en/posts/x/` -> `/posts/x/` (paths without a known prefix are returned unchanged). */
export function stripLocale(pathname: string, locale: Locale = defaultLocale): string {
  const prefix = `/${locale}`;
  if (pathname === prefix) return '/';
  return pathname.startsWith(`${prefix}/`) ? pathname.slice(prefix.length) : pathname;
}

export const postPath = (id: string): string => url(`/posts/${id}/`);
export const tagPath = (slug: string): string => url(`/tags/${slug}/`);
export const categorySlugPath = (slug: string): string => url(`/categories/${slug}/`);

export const projectPath = (id: string): string => url(`/projects/${id}/`);
/** File URL of the Atom feed: the OLD address (`/feed.xml`) that subscribers know; `/en/feed.xml` serves the same content. No trailing slash, unlike page URLs. */
export const feedPath = (): string => '/feed.xml';

/** Astro `redirects` map: every URL of the old site (src/data/legacy-urls.ts, no locale prefix) -> its `/en/` page. */
export function legacyRedirects(): Record<string, string> {
  const strip = (path: string): string => (path === '/' ? path : path.slice(0, -1));
  return Object.fromEntries(legacyUrls.map((from) => [strip(from), url(from)]));
}
