// Verifies that every URL of the old site (patodev.pl/sitemap.xml) redirects to an existing /en/ page in the BUILT dist/.
// Usage: npm run build && npm run check:urls   (Node >= 22.18 runs .ts natively)
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const SITEMAP = process.env['OLD_SITEMAP'] ?? 'https://patodev.pl/sitemap.xml';
const DIST = 'dist';

const res = await fetch(SITEMAP);
if (!res.ok) throw new Error(`Cannot fetch ${SITEMAP}: ${res.status}`);
const xml = await res.text();
const oldPaths = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => new URL(m[1] ?? '').pathname);

const fileFor = (path: string): string => join(DIST, path.endsWith('/') ? `${path}index.html` : path);
const refreshTarget = (html: string): string | undefined =>
  /<meta\s+http-equiv="refresh"\s+content="[^"]*?url=([^"]+)"/i.exec(html)?.[1];

const missing: string[] = [];
const brokenTarget: string[] = [];
const wrongTarget: string[] = [];
let ok = 0;
for (const path of oldPaths) {
  const file = fileFor(path);
  if (!existsSync(file)) { missing.push(path); continue; }
  const target = refreshTarget(readFileSync(file, 'utf8'));
  if (!target) { missing.push(`${path} (file exists but is not a redirect)`); continue; }
  if (target !== `/en${path}`) wrongTarget.push(`${path} -> ${target} (expected /en${path})`);
  if (!existsSync(fileFor(target))) { brokenTarget.push(`${path} -> ${target}`); continue; }
  if (target === `/en${path}`) ok++;
}

// dist pages without an old counterpart (informational)
const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]));
const enPages = walk(join(DIST, 'en'))
  .filter((f) => f.endsWith('index.html'))
  .map((f) => `/${relative(DIST, f).replace(/index\.html$/, '')}`);
const oldSet = new Set(oldPaths.map((p) => `/en${p}`));
const extra = enPages.filter((p) => !oldSet.has(p));

// category/tag slug diff
const slugs = (paths: string[], section: string): Set<string> =>
  new Set(paths.map((p) => new RegExp(`^${section}/([^/]+)/$`).exec(p)?.[1]).filter((s): s is string => !!s));
const newPaths = enPages.map((p) => p.replace(/^\/en/, ''));
const diffs: string[] = [];
let slugMissing = 0;
for (const section of ['/categories', '/tags']) {
  const o = slugs(oldPaths, section);
  const n = slugs(newPaths, section);
  for (const s of o) if (!n.has(s)) { diffs.push(`MISSING ${section}/${s}/`); slugMissing++; }
  for (const s of n) if (!o.has(s)) diffs.push(`new     ${section}/${s}/`);
}

const list = (title: string, items: string[]): void => {
  console.log(`\n${title}: ${items.length}`);
  for (const i of items) console.log(`  ${i}`);
};
console.log(`Old sitemap URLs: ${oldPaths.length}; redirecting correctly to an existing /en/ page: ${ok}`);
list('ERROR missing / not a redirect', missing);
list('ERROR redirect to non-existent target', brokenTarget);
list('ERROR redirect target differs from /en/<path>', wrongTarget);
list('INFO /en/ pages without an old URL', extra);
list('Category/tag slugs vs old sitemap (new = ok, MISSING = error)', diffs);
process.exit(missing.length + brokenTarget.length + wrongTarget.length + slugMissing > 0 ? 1 : 0);
