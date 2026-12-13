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
/** File URL of the Atom feed (no trailing slash, unlike page URLs). */
export const feedPath = (): string => url('/feed.xml').slice(0, -1);

/** Astro `redirects` map for the old root URLs (no locale prefix) -> their `/en/` pages. Dynamic params are enumerated by the target routes' getStaticPaths. */
export function legacyRedirects(options: { projects: boolean }): Record<string, string> {
  const pairs = ['/', '/about-me/', '/archives/', '/tags/', '/categories/', '/projects/', '/posts/[slug]/', '/tags/[slug]/', '/categories/[slug]/', '/projects/[slug]/'].filter((p) => options.projects || !p.startsWith('/projects/'));
  return Object.fromEntries(pairs.map((from) => [from === '/' ? from : from.slice(0, -1), from === '/' ? url(from) : url(from).slice(0, -1)]));
}
