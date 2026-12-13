import { getCollection, type CollectionEntry } from 'astro:content';
import { warsawDay } from './jekyll-date';
import { url } from './url';

export type Post = CollectionEntry<'posts'>;

export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => data.published);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || a.id.localeCompare(b.id));
}

export function wordCount(post: Post): number {
  return (post.body ?? '').split(/\s+/).filter(Boolean).length;
}

export function readingMinutes(post: Post): number {
  return Math.max(1, Math.round(wordCount(post) / 220));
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
    for (const name of new Set(post.data[key])) {
      const slug = slugify(name);
      const term = map.get(slug) ?? { name, slug, posts: [] };
      term.posts.push(post);
      map.set(slug, term);
    }
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));
}
