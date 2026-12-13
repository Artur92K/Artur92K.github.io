import { getCollection, render, type CollectionEntry } from 'astro:content';
import { lastModifiedIgnoreRevs } from '../data/site';
import { gitLastModified } from './git-lastmod';
import { warsawDay } from './jekyll-date';
import { seriesList } from '../data/series';
import { relatedPosts, seriesInfo, type RelatedCandidate, type SeriesInfo } from './post-relations';
import { url } from './url';

export type Post = CollectionEntry<'posts'>;

async function loadPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => data.published);
  // Front matter `lastModified`/`last_modified_at` wins; otherwise the git history (see git-lastmod.ts).
  const withDates = posts.map((post) => {
    const lastModified = post.data.lastModified ?? (post.filePath ? gitLastModified(post.filePath, lastModifiedIgnoreRevs) : undefined);
    return lastModified ? { ...post, data: { ...post.data, lastModified } } : post;
  });
  return withDates.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || a.id.localeCompare(b.id));
}

let postsCache: Promise<Post[]> | undefined;
/** Published posts, newest first; loaded once per build (dev reloads so content edits show up) (front matter dates + git history are not cheap). */
export const getPosts = (): Promise<Post[]> => (import.meta.env.DEV ? loadPosts() : (postsCache ??= loadPosts()));

const minutesCache = new Map<string, Promise<number>>();

/** Reading time in minutes, computed by the `remarkReadingTime` plugin (stored as `minutesRead` in the rendered frontmatter). */
export function readingMinutes(post: Post): Promise<number> {
  let minutes = minutesCache.get(post.id);
  if (!minutes) {
    minutes = render(post).then(({ remarkPluginFrontmatter }) => {
      const n = Number(remarkPluginFrontmatter['minutesRead']);
      return Number.isFinite(n) && n > 0 ? n : 1;
    });
    minutesCache.set(post.id, minutes);
  }
  return minutes;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** `lastModified` when it is at least one day later than `date`; otherwise undefined (no "Updated" line). */
export function updatedDate(post: Post): Date | undefined {
  const { date, lastModified } = post.data;
  return lastModified && lastModified.valueOf() - date.valueOf() >= DAY_MS ? lastModified : undefined;
}

export function isoDay(date: Date): string {
  return warsawDay(date);
}

export const PAGE_SIZE = 10;

/** URL of list page n: page 1 is the site root, never /page/1/. */
export function pagePath(n: number): string {
  return n <= 1 ? url('/') : url(`/page/${n}/`);
}

/** Compact page list, e.g. 1 … 4 5 6 … 12. */
export function pageItems(current: number, total: number): Array<number | null> {
  const keep = new Set([1, total, current - 1, current, current + 1]);
  const out: Array<number | null> = [];
  let prev = 0;
  for (let n = 1; n <= total; n++) {
    if (!keep.has(n)) continue;
    if (n - prev > 1) out.push(null);
    out.push(n);
    prev = n;
  }
  return out;
}

/** Stable chip colour slot (0-5) per tag/category name: the same name always gets the same colour. */
export function chipSlot(name: string): number {
  let h = 0;
  for (const ch of name.toLowerCase()) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % 6;
}

/** URL slug for a category/tag name (lowercase, non-alphanumerics collapsed to '-'), as Jekyll/Chirpy did. */
export function slugify(name: string): string {
  return name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');
}

export interface Term { name: string; slug: string; posts: Post[] }

/** Group posts by category or tag; names that slugify identically are merged. Sorted alphabetically. */
export function groupTerms(posts: Post[], key: 'categories' | 'tags'): Term[] {
  const map = new Map<string, Term>();
  for (const post of posts) {
    // One entry per slug: `JUnit` and `junit` on the same post are the same term.
    for (const [slug, name] of new Map(post.data[key].map((n) => [slugify(n), n] as const))) {
      const term = map.get(slug) ?? { name, slug, posts: [] };
      term.posts.push(post);
      map.set(slug, term);
    }
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));
}

/** Series membership of a published post: position, size and neighbours (published posts only). */
export async function getSeries(postId: string): Promise<SeriesInfo<Post> | undefined> {
  const posts = await getPosts();
  return seriesInfo(postId, new Map(posts.map((p) => [p.id, p])), seriesList);
}

/** Up to 3 related published posts, excluding the post itself and its series siblings. */
export async function getRelatedPosts(post: Post): Promise<Post[]> {
  const posts = await getPosts();
  const series = seriesList.find((s) => s.posts.includes(post.id));
  const exclude = new Set(series?.posts ?? []);
  const pick = (p: Post): RelatedCandidate => ({ id: p.id, date: p.data.date, categories: p.data.categories, tags: p.data.tags });
  return relatedPosts(pick(post), posts, pick, exclude);
}
