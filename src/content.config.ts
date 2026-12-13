import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { parseJekyllDate } from './lib/jekyll-date';

/** Jekyll-style list: trimmed, empty entries dropped. */
const names = z.array(z.string()).transform((a) => a.map((s) => s.trim()).filter(Boolean));
const jekyllDate = z.preprocess(parseJekyllDate, z.date());

const image = z.object({ path: z.string(), alt: z.string().optional() });
/** Content language; only English exists for now. */
const lang = z.enum(['en']).optional();

/** File `YYYY-MM-DD-slug.md(x)` -> id (and URL) `slug`; the date prefix is only for ordering files.
 *  The authoritative date is `date` in the front matter. */
const contentLoader = (base: string) =>
  glob({
    pattern: '**/*.{md,mdx}',
    base,
    generateId: ({ entry }) => entry.replace(/\.mdx?$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, ''),
  });

const posts = defineCollection({
  loader: contentLoader('./src/content/posts'),
  schema: z.object({
    title: z.string(),
    date: jekyllDate,
    description: z.string(),
    categories: names,
    tags: names,
    image: image.optional(),
    lang,
    published: z.boolean().default(true),
    comments: z.boolean().default(true),
    last_modified_at: jekyllDate.optional(),
    lastModified: jekyllDate.optional(),
  }).transform(({ last_modified_at, lastModified, ...rest }) => ({ ...rest, lastModified: lastModified ?? last_modified_at })),
});

const projects = defineCollection({
  loader: contentLoader('./src/content/projects'),
  schema: z.object({
    title: z.string(),
    /** Project start. */
    date: jekyllDate,
    description: z.string(),
    status: z.enum(['active', 'idea', 'archived']),
    kind: z.enum(['mod', 'tool', 'oss', 'experiment']),
    href: z.string().optional(),
    repo: z.string().optional(),
    tags: names.default([]),
    image: image.optional(),
    lang,
    published: z.boolean().default(true),
  }),
});

export const collections = { posts, projects };
