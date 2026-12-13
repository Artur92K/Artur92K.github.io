import { slugify } from './slug.ts';

/** `2026-12-13T14:05:00+01:00`: the instant written in Europe/Warsaw wall time with its UTC offset (what front matter `date` expects). */
export function warsawIso(date: Date): string {
  const p: Record<string, string> = {};
  for (const { type, value } of new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Warsaw', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(date)) p[type] = value;
  const wall = Date.UTC(Number(p['year']), Number(p['month']) - 1, Number(p['day']), Number(p['hour']), Number(p['minute']), Number(p['second']));
  const offsetMin = Math.round((wall - Math.floor(date.getTime() / 1000) * 1000) / 60000);
  const sign = offsetMin < 0 ? '-' : '+';
  const abs = Math.abs(offsetMin);
  const hh = String(Math.floor(abs / 60)).padStart(2, '0');
  const mm = String(abs % 60).padStart(2, '0');
  return `${p['year']}-${p['month']}-${p['day']}T${p['hour']}:${p['minute']}:${p['second']}${sign}${hh}:${mm}`;
}

/** `["a", " b"]` from `"a, b"`; empty entries dropped. */
export const splitList = (value: string | undefined): string[] => (value ?? '').split(',').map((s) => s.trim()).filter(Boolean);

const yamlString = (s: string): string => JSON.stringify(s);
const yamlList = (items: readonly string[]): string => `[ ${items.map((i) => (/^[\w .-]+$/.test(i) ? i : yamlString(i))).join(', ')} ]`;

export interface NewPost {
  title: string;
  now: Date;
  description?: string | undefined;
  categories?: readonly string[] | undefined;
  tags?: readonly string[] | undefined;
  image?: string | undefined;
  draft?: boolean | undefined;
  mdx?: boolean | undefined;
}

/** File name (`YYYY-MM-DD-slug.md`) and content of a new post. */
export function buildPost(post: NewPost): { file: string; content: string } {
  const iso = warsawIso(post.now);
  const slug = slugify(post.title);
  if (!slug) throw new Error('The title needs at least one letter or digit.');
  const front = [
    '---',
    `title: ${yamlString(post.title)}`,
    `date: ${iso}`,
    `description: ${yamlString(post.description ?? '')}`,
    `categories: ${yamlList(post.categories ?? [])}`,
    `tags: ${yamlList(post.tags ?? [])}`,
    ...(post.image ? ['image:', `  path: ${post.image}`, `  alt: ${yamlString(post.title)}`] : []),
    ...(post.draft ? ['published: false'] : []),
    '---',
    '',
    '',
  ];
  return { file: `${iso.slice(0, 10)}-${slug}.${post.mdx ? 'mdx' : 'md'}`, content: front.join('\n') };
}

export const projectStatuses = ['active', 'idea', 'archived'] as const;
export const projectKinds = ['mod', 'tool', 'oss', 'experiment'] as const;

export interface NewProject {
  title: string;
  now: Date;
  description?: string | undefined;
  status?: (typeof projectStatuses)[number] | undefined;
  kind?: (typeof projectKinds)[number] | undefined;
  repo?: string | undefined;
  href?: string | undefined;
  tags?: readonly string[] | undefined;
  draft?: boolean | undefined;
}

/** File name (`YYYY-MM-DD-slug.md`, date = project start) and content of a new project. */
export function buildProject(project: NewProject): { file: string; content: string } {
  const slug = slugify(project.title);
  if (!slug) throw new Error('The title needs at least one letter or digit.');
  const day = warsawIso(project.now).slice(0, 10);
  const front = [
    '---',
    `title: ${yamlString(project.title)}`,
    `date: ${day}`,
    `description: ${yamlString(project.description ?? '')}`,
    `status: ${project.status ?? 'idea'}`,
    `kind: ${project.kind ?? 'tool'}`,
    ...(project.repo ? [`repo: ${project.repo}`] : []),
    ...(project.href ? [`href: ${project.href}`] : []),
    `tags: ${yamlList(project.tags ?? [])}`,
    ...(project.draft ? ['published: false'] : []),
    '---',
    '',
    '',
  ];
  return { file: `${day}-${slug}.md`, content: front.join('\n') };
}
