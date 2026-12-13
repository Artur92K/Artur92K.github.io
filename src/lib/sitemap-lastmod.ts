import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseJekyllDate } from './jekyll-date';

const postsDir = new URL('../content/posts/', import.meta.url);

/** Front matter value of a top-level scalar key, or undefined. */
function frontMatterValue(text: string, key: string): string | undefined {
  const block = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1] ?? '';
  const m = new RegExp(`^${key}:\\s*(.+?)\\s*$`, 'm').exec(block);
  return m?.[1]?.replace(/^["']|["']$/g, '');
}

/**
 * `/en/posts/<slug>/` -> ISO lastmod (front matter `lastModified` / `last_modified_at`, else `date`).
 * Read straight from the files because astro.config.mjs cannot use `astro:content`.
 * Git-derived modification dates (see posts.ts) are not used here, only what the front matter says.
 */
export function postLastmods(base: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const name of readdirSync(postsDir)) {
    const m = /^\d{4}-\d{2}-\d{2}-(.+)\.mdx?$/.exec(name);
    if (!m?.[1]) continue;
    const text = readFileSync(fileURLToPath(new URL(name, postsDir)), 'utf8');
    const raw = frontMatterValue(text, 'lastModified') ?? frontMatterValue(text, 'last_modified_at') ?? frontMatterValue(text, 'date');
    const parsed = raw ? parseJekyllDate(raw) : undefined;
    if (parsed instanceof Date && !Number.isNaN(parsed.valueOf())) out.set(`${base}/en/posts/${m[1]}/`, parsed.toISOString());
  }
  return out;
}
