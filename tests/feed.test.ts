import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { XMLParser, XMLValidator } from 'fast-xml-parser';
import { feedHtml } from '../src/lib/feed-html.ts';

test('feedHtml makes URLs absolute and strips scripts', () => {
  const out = feedHtml(
    '<p><a href="/en/x/">a</a> <a href="#sec">s</a> <a href="https://e.com/">e</a></p><img src="/a.png" srcset="/a.png 1x, /b.png 2x"><script>alert(1)</script>',
    'https://patodev.pl',
    'https://patodev.pl/en/posts/p/',
  );
  assert.equal(
    out,
    '<p><a href="https://patodev.pl/en/x/">a</a> <a href="https://patodev.pl/en/posts/p/#sec">s</a> <a href="https://e.com/">e</a></p><img src="https://patodev.pl/a.png" srcset="https://patodev.pl/a.png 1x, https://patodev.pl/b.png 2x">',
  );
});

// Build check: needs `astro build` first (npm run build), skipped otherwise.
test('built feed is well-formed Atom, entry ids keep the old /posts/<slug>/ address', { skip: !existsSync('dist/en/feed.xml') }, () => {
  const xml = readFileSync('dist/en/feed.xml', 'utf8');
  assert.equal(XMLValidator.validate(xml), true);
  const feed = new XMLParser({ ignoreAttributes: false, isArray: (name) => name === 'entry' }).parse(xml) as {
    feed: { entry: { id: string; link: { '@_href': string }; content: { '#text': string; '@_type': string } }[] };
  };
  const slugs = readdirSync('src/content/posts')
    .filter((f) => /^\d{4}-\d{2}-\d{2}-.*\.mdx?$/.test(f))
    .map((f) => f.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.mdx?$/, ''));
  const entries = feed.feed.entry;
  const ids = new Set(entries.map((e) => e.id));
  for (const slug of slugs) {
    // unpublished posts are not in the feed
    if (ids.has(`https://patodev.pl/posts/${slug}/`)) {
      const e = entries.find((x) => x.id === `https://patodev.pl/posts/${slug}/`);
      assert.equal(e?.link['@_href'], `https://patodev.pl/en/posts/${slug}/`);
    }
  }
  assert.ok(!ids.has('https://patodev.pl/posts/benefits/'), 'benefits is excluded from the feed (feed: false)');
  assert.ok(entries.length >= slugs.length - 2);
  for (const e of entries) {
    assert.match(e.id, /^https:\/\/patodev\.pl\/posts\/[\w-]+\/$/);
    assert.equal(e.content['@_type'], 'html');
    assert.ok(e.content['#text'].length > 100);
    assert.doesNotMatch(e.content['#text'], /<script|(?:href|src)="\/(?!\/)/);
  }
});

// /feed.xml (the address subscribers already use) is served directly with the same entries as /en/feed.xml, not redirected.
test('/feed.xml is a real Atom feed with the same entries as /en/feed.xml', { skip: !existsSync('dist/feed.xml') }, () => {
  const read = (f: string): string => readFileSync(f, 'utf8');
  const root = read('dist/feed.xml');
  const en = read('dist/en/feed.xml');
  assert.equal(XMLValidator.validate(root), true);
  assert.match(root, /<link rel="self" type="application\/atom\+xml" href="https:\/\/patodev\.pl\/feed\.xml"\/>/);
  assert.match(en, /href="https:\/\/patodev\.pl\/en\/feed\.xml"/);
  assert.doesNotMatch(root, /http-equiv="refresh"/);
  const body = (x: string): string => x.slice(x.indexOf('<entry>'));
  assert.equal(body(root), body(en));
  assert.match(root, /<id>https:\/\/patodev\.pl\/<\/id>/);
});
