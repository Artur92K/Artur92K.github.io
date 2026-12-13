// Verifies that post content is migrated 1:1 from the old Jekyll blog (git ref origin/main, _posts/).
// Usage: npm run verify:content   (Node >= 22.18 runs .ts natively). Exit 1 on any UNEXPECTED difference.
// Env: OLD_REPO (path of the old repo), OLD_REF (default origin/main).
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const OLD_REPO = process.env['OLD_REPO'];
if (!OLD_REPO) throw new Error('Set OLD_REPO to the path of the old Jekyll repo.');
const OLD_REF = process.env['OLD_REF'] ?? 'origin/main';
const POSTS = 'src/content/posts';
const SKIP_SLUGS = new Set(['anatomy-of-a-green-test']); // new post, no original

const git = (...args: string[]): string =>
  execFileSync('git', ['-C', OLD_REPO, ...args], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });

const slugOf = (file: string): string => file.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.mdx?$/, '');
const normLines = (s: string): string[] => s.replace(/\r\n?/g, '\n').split('\n').map((l) => l.replace(/\s+$/, ''));

interface Parsed { fm: Map<string, string>; body: string }

const splitDoc = (raw: string): Parsed => {
  const text = raw.replace(/\r\n?/g, '\n');
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(text);
  if (!m) throw new Error('No front matter');
  return { fm: parseFm(m[1] ?? ''), body: m[2] ?? '' };
};

// Minimal YAML subset: `key: scalar`, `key: [a, b]`, one level of nested `  sub: scalar`.
const parseFm = (src: string): Map<string, string> => {
  const out = new Map<string, string>();
  let parent = '';
  for (const line of src.split('\n')) {
    if (!line.trim()) continue;
    const m = /^(\s*)([A-Za-z_][\w-]*):\s*(.*?)\s*$/.exec(line);
    if (!m) throw new Error(`Unparsable front matter line: ${line}`);
    const nested = (m[1] ?? '').length > 0;
    const key = nested ? `${parent}.${m[2] ?? ''}` : (m[2] ?? '');
    let val = m[3] ?? '';
    if (!nested) parent = key;
    if (val === '' ) continue; // parent of a nested map
    if (val.startsWith('[') && val.endsWith(']')) {
      val = val.slice(1, -1).split(',').map((s) => s.trim()).filter(Boolean).join(',');
    } else if (/^(["']).*\1$/.test(val)) {
      val = val.slice(1, -1);
    }
    out.set(key, val.replace(/\s+/g, ' ').trim());
  }
  return out;
};

// Documented deviations (rezultat.md, "Odstepstwa od 1:1"). Applied to the OLD body; each hit is counted as expected.
interface Rule { name: string; applies: (file: string) => boolean; re: RegExp; to: string | ((...m: string[]) => string) }
const slugRe = /\{%\s*post_url\s+(?:\d{4}-\d{2}-\d{2}-)([\w-]+)\s*%\}/g;
const RULES: Rule[] = [
  { name: '{% include warn.html %} -> <Warn>', applies: (f) => f.endsWith('.mdx'),
    re: /\{%\s*include warn\.html content="([\s\S]*?)"\s*%\}/g, to: (_m, c = '') => `<Warn>\n${c}\n</Warn>` },
  { name: '<br> -> <br />', applies: (f) => f.endsWith('.mdx'), re: /<br>/g, to: '<br />' },
  { name: '{% post_url %} -> /posts/<slug>/', applies: () => true, re: slugRe, to: (_m, s = '') => `/posts/${s}/` },
  { name: 'removed {: rel="nofollow" }', applies: () => true, re: /\{:\s*rel="nofollow"\s*\}/g, to: '' },
];
// post_url sits inside ](...): the Liquid tag becomes the path, the surrounding markup stays. Newlines inside the tag collapse.

const expectedFmDiffs = (slug: string): Set<string> =>
  slug === 'benefits' ? new Set(['image.path', 'image.alt']) : new Set(); // cover placeholder is NEW

// Line diff via LCS: returns lines prefixed with "- " (old only) / "+ " (new only).
const diffLines = (a: string[], b: string[]): string[] => {
  const n = a.length, m = b.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      dp[i]![j] = a[i] === b[j] ? (dp[i + 1]![j + 1] ?? 0) + 1 : Math.max(dp[i + 1]![j] ?? 0, dp[i]![j + 1] ?? 0);
  const out: string[] = [];
  let i = 0, j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && a[i] === b[j]) { i++; j++; }
    else if (j < m && (i >= n || (dp[i]![j + 1] ?? 0) >= (dp[i + 1]![j] ?? 0))) out.push(`+ [new:${j + 1}] ${b[j] ?? ''}`), j++;
    else out.push(`- [old:${i + 1}] ${a[i] ?? ''}`), i++;
  }
  return out;
};

const oldFiles = git('ls-tree', '--name-only', `${OLD_REF}:_posts/`).split('\n').filter((f) => /\.md$/.test(f));
const oldBySlug = new Map(oldFiles.map((f) => [slugOf(f), f]));

interface Row { post: string; original: string; fm: string; body: string; problems: string[] }
const rows: Row[] = [];

for (const file of readdirSync(POSTS).filter((f) => /^[^.].*\.mdx?$/.test(f)).sort()) {
  const slug = slugOf(file);
  if (SKIP_SLUGS.has(slug)) { rows.push({ post: file, original: '(new post)', fm: '-', body: 'skipped', problems: [] }); continue; }
  const oldFile = oldBySlug.get(slug);
  if (!oldFile) { rows.push({ post: file, original: 'MISSING', fm: '-', body: '-', problems: ['no original found'] }); continue; }
  const problems: string[] = [];
  const neu = splitDoc(readFileSync(join(POSTS, file), 'utf8'));
  const old = splitDoc(git('show', `${OLD_REF}:_posts/${oldFile}`));

  // front matter
  const fmExpected: string[] = [];
  const fmBad: string[] = [];
  const allowed = expectedFmDiffs(slug);
  for (const key of new Set([...old.fm.keys(), ...neu.fm.keys()])) {
    const a = old.fm.get(key), b = neu.fm.get(key);
    if (a === b) continue;
    const msg = `${key}: ${JSON.stringify(a ?? null)} -> ${JSON.stringify(b ?? null)}`;
    (allowed.has(key) ? fmExpected : fmBad).push(msg);
  }
  problems.push(...fmBad.map((m) => `front matter: ${m}`));

  // body
  let oldBody = old.body.replace(/\r\n?/g, '\n');
  const counts = new Map<string, number>();
  for (const r of RULES) {
    if (!r.applies(file)) continue;
    oldBody = oldBody.replace(r.re, (...args: unknown[]) => {
      counts.set(r.name, (counts.get(r.name) ?? 0) + 1);
      const m = args.filter((x): x is string => typeof x === 'string');
      return typeof r.to === 'string' ? r.to : r.to(...m);
    });
  }
  // Warn component needs its import right after the front matter (MDX).
  if (counts.has('{% include warn.html %} -> <Warn>')) {
    oldBody = `\nimport Warn from "../../components/callouts/Warn.astro";\n${oldBody.startsWith('\n') ? '' : '\n'}${oldBody}`;
    counts.set('added import Warn (MDX)', 1);
  }
  const diff = diffLines(normLines(oldBody), normLines(neu.body));
  if (diff.length) problems.push(...diff.map((d) => `body: ${d}`));
  const expectedTotal = [...counts.values()].reduce((s, n) => s + n, 0);
  const detail = [...counts].map(([k, n]) => `${n}x ${k}`).join('; ');
  rows.push({
    post: file, original: oldFile,
    fm: fmBad.length ? `${fmBad.length} DIFF` : fmExpected.length ? `OK (expected: ${fmExpected.map((m) => m.split(':')[0]).join(', ')} new)` : 'OK',
    body: diff.length ? `${diff.length} UNEXPECTED` : expectedTotal ? `${expectedTotal} expected (${detail})` : 'identical',
    problems,
  });
}

const pad = (s: string, n: number): string => (s.length >= n ? s : s + ' '.repeat(n - s.length));
const w = (k: 'post' | 'original' | 'fm'): number => Math.max(k.length, ...rows.map((r) => r[k].length));
console.log(`${pad('post', w('post'))}  ${pad('original', w('original'))}  ${pad('front matter', w('fm'))}  body`);
for (const r of rows) console.log(`${pad(r.post, w('post'))}  ${pad(r.original, w('original'))}  ${pad(r.fm, w('fm'))}  ${r.body}`);

const bad = rows.filter((r) => r.problems.length);
if (bad.length) {
  console.log('\nUNEXPECTED differences:');
  for (const r of bad) { console.log(`\n${r.post}`); for (const p of r.problems) console.log(`  ${p}`); }
  process.exit(1);
}
console.log('\nOK: all differences match the documented deviations.');
