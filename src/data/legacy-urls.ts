/**
 * Every URL of the old Jekyll site that Google and subscribers know (from https://patodev.pl/sitemap.xml), without the locale prefix.
 * Each one redirects to its `/en/` page (see `legacyRedirects` in src/lib/url.ts); new pages need no entry.
 * `npm run check:urls` compares this list with the live old sitemap and checks that every target exists.
 */
const tags = ['ai', 'architecture', 'automation', 'business', 'coroutines', 'gemini', 'google', 'jdk', 'job', 'junit', 'kotlin', 'productivity', 'prompting', 'testing'];
const categories = ['ai', 'architecture', 'career', 'it', 'kotlin', 'software'];
const posts = [
  'benefits',
  'junit6-suspend',
  'legacy-greenfield-ai-impact',
  'legacy-greenfield-pain-is-temporary',
  'legacy-greenfield-unexpected-benefits',
  'umiejetnosci-jutra-ai',
];

export const legacyUrls: readonly string[] = [
  '/',
  '/about-me/',
  '/archives/',
  '/categories/',
  '/tags/',
  ...categories.map((c) => `/categories/${c}/`),
  ...tags.map((t) => `/tags/${t}/`),
  ...posts.map((p) => `/posts/${p}/`),
];
