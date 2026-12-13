// Creates a new post or project file with front matter.
//   npm run new -- "Post title" [--categories "Software,Architecture"] [--tags "a,b"] [--description "..."] [--image /assets/images/x.png] [--draft] [--mdx]
//   npm run new:project -- "Project name" [--status active|idea|archived] [--kind mod|tool|oss|experiment] [--repo URL] [--href URL] [--tags "a,b"] [--description "..."] [--draft]
// Runs on Node >= 22.18 (TypeScript natively). Never overwrites an existing file.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { buildPost, buildProject, projectKinds, projectStatuses, splitList } from '../src/lib/new-content.ts';

const [kind, ...rest] = process.argv.slice(2);
if (kind !== 'post' && kind !== 'project') {
  console.error('Usage: node scripts/new.ts <post|project> "Title" [options]   (see the header of this file)');
  process.exit(1);
}

const { values, positionals } = parseArgs({
  args: rest,
  allowPositionals: true,
  options: {
    categories: { type: 'string' },
    tags: { type: 'string' },
    description: { type: 'string' },
    image: { type: 'string' },
    status: { type: 'string' },
    kind: { type: 'string' },
    repo: { type: 'string' },
    href: { type: 'string' },
    draft: { type: 'boolean', default: false },
    mdx: { type: 'boolean', default: false },
  },
});
const title = positionals.join(' ').trim();
if (!title) {
  console.error(`Give a title: npm run ${kind === 'post' ? 'new' : 'new:project'} -- "My title"`);
  process.exit(1);
}

const oneOf = <T extends string>(value: string | undefined, allowed: readonly T[], name: string): T | undefined => {
  if (value === undefined) return undefined;
  const hit = allowed.find((a) => a === value);
  if (!hit) throw new Error(`--${name} must be one of: ${allowed.join(', ')}`);
  return hit;
};

try {
  const now = new Date();
  const dir = kind === 'post' ? 'src/content/posts' : 'src/content/projects';
  const tags = splitList(values.tags);
  const { file, content } =
    kind === 'post'
      ? buildPost({ title, now, draft: values.draft, mdx: values.mdx, description: values.description, categories: splitList(values.categories), tags, image: values.image })
      : buildProject({
          title, now, draft: values.draft, description: values.description, tags, repo: values.repo, href: values.href,
          status: oneOf(values.status, projectStatuses, 'status'),
          kind: oneOf(values.kind, projectKinds, 'kind'),
        });
  const path = `${dir}/${file}`;
  if (existsSync(path)) throw new Error(`${path} already exists.`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(path, content, { flag: 'wx' });
  console.log(`Created ${path}`);
  if (kind === 'project') console.log('Projects are hidden while `features.projects` is false in src/data/site.ts.');
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
