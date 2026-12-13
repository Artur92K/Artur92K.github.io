import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Element, Root } from 'hast';
import type { Root as MdRoot } from 'mdast';
import type { VFile } from 'vfile';
import { rehypeLinks } from '../src/plugins/rehype-links.ts';
import { minutesToRead, remarkReadingTime } from '../src/plugins/remark-reading-time.ts';
import { gitLastModified } from '../src/lib/git-lastmod.ts';

const a = (href: string, rel?: string[]): Element => ({
  type: 'element',
  tagName: 'a',
  properties: rel ? { href, rel } : { href },
  children: [],
});
const run = (...links: Element[]): Element[] => {
  const tree: Root = { type: 'root', children: links };
  rehypeLinks({
    siteHost: 'patodev.pl',
    nofollowHosts: ['bairesdev.com'],
    localizePrefixes: ['/posts/'],
    localize: (p) => `/en${p}`,
  })(tree);
  return links;
};

test('nofollow only for configured hosts, no target/noopener', () => {
  const [bd, sub, other, own] = run(
    a('https://www.bairesdev.com/blog/x/'),
    a('https://bairesdev.com/x'),
    a('https://example.com/'),
    a('https://patodev.pl/en/'),
  );
  assert.deepEqual(bd?.properties['rel'], ['nofollow']);
  assert.deepEqual(sub?.properties['rel'], ['nofollow']);
  assert.equal(other?.properties['rel'], undefined);
  assert.equal(own?.properties['rel'], undefined);
  assert.equal(bd?.properties['target'], undefined);
});

test('nofollow keeps existing rel tokens and is not duplicated', () => {
  const [l] = run(a('https://bairesdev.com/', ['noreferrer', 'nofollow']));
  assert.deepEqual(l?.properties['rel'], ['noreferrer', 'nofollow']);
});

test('/posts/ links get the locale prefix, fragment kept; others untouched', () => {
  const [p, f, other, proto, ext] = run(
    a('/posts/x/'),
    a('/posts/x/#s-1'),
    a('/assets/a.png'),
    a('//cdn.example.com/posts/x/'),
    a('https://example.com/posts/x/'),
  );
  assert.equal(p?.properties['href'], '/en/posts/x/');
  assert.equal(f?.properties['href'], '/en/posts/x/#s-1');
  assert.equal(other?.properties['href'], '/assets/a.png');
  assert.equal(proto?.properties['href'], '//cdn.example.com/posts/x/');
  assert.equal(ext?.properties['href'], 'https://example.com/posts/x/');
});

test('reading time: min 1, 200 wpm, rounded up to half-minutes first', () => {
  assert.equal(minutesToRead('word '.repeat(5)), 1);
  assert.equal(minutesToRead('word '.repeat(400)), 2);
  assert.equal(minutesToRead('word '.repeat(450)), 3);
});

test('remarkReadingTime writes minutesRead and skips MDX imports', () => {
  const tree = {
    type: 'root',
    children: [
      { type: 'mdxjsEsm', value: 'import X from "x"; '.repeat(1000) },
      { type: 'paragraph', children: [{ type: 'text', value: 'word '.repeat(300) }] },
    ],
  } as unknown as MdRoot;
  const file = { data: { astro: { frontmatter: {} as Record<string, unknown> } } } as unknown as VFile;
  remarkReadingTime()(tree, file);
  assert.equal((file.data as { astro: { frontmatter: Record<string, unknown> } }).astro.frontmatter['minutesRead'], 2);
});

test('gitLastModified: unknown file has no history -> undefined', () => {
  assert.equal(gitLastModified('definitely/not/tracked.md'), undefined);
});
