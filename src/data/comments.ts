/**
 * giscus configuration. Values are copied 1:1 from the old Jekyll blog's
 * `_config.yml` (`comments.giscus`), see /Users/Artur/work/repo/Artur92K.github.io.
 * Attribute reference: https://github.com/giscus/giscus/blob/main/ADVANCED-USAGE.md
 */
export const giscus = {
  repo: 'Artur92K/Artur92K.github.io',
  repoId: 'R_kgDOLKwF1Q',
  category: 'Posts',
  categoryId: 'DIC_kwDOLKwF1c4C1Vey',
  strict: '1',
  reactionsEnabled: '1',
  inputPosition: 'bottom',
  lang: 'en',
  /** Built-in giscus theme; the site is dark only. Change it here. */
  theme: 'transparent_dark',
} as const;

/**
 * Discussion title, shared by all languages: the old pathname without the
 * leading slash and with the trailing one (e.g. `posts/benefits/`), so existing
 * discussions stay linked. Changing it creates new, empty threads.
 */
export function commentsTerm(slug: string): string {
  return `posts/${slug}/`;
}
