import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { parseJekyllDate } from './lib/jekyll-date';

/** Jekyll-style list: trimmed, empty entries dropped. */
const names = z.array(z.string()).transform((a) => a.map((s) => s.trim()).filter(Boolean));
const jekyllDate = z.preprocess(parseJekyllDate, z.date());

const posts = defineCollection({
  // File `YYYY-MM-DD-slug.md(x)` -> id (and URL) `slug`; the date prefix is only for ordering files.
  // The authoritative date is `date` in the front matter.
  loader: glob({
    pattern: '**/*.{md,mdx}',
    base: './src/content/posts',
    generateId: ({ entry }) => entry.replace(/\.mdx?$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, ''),
  }),
  schema: z.object({
    title: z.string(),
    date: jekyllDate,
    description: z.string(),
    categories: names,
    tags: names,
    image: z.object({ path: z.string(), alt: z.string().optional() }).optional(),
    published: z.boolean().default(true),
    last_modified_at: jekyllDate.optional(),
    lastModified: jekyllDate.optional(),
  }).transform(({ last_modified_at, lastModified, ...rest }) => ({ ...rest, lastModified: lastModified ?? last_modified_at })),
});

export const collections = { posts };
