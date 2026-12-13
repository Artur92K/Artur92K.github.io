import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildPost, buildProject, splitList, warsawIso } from '../src/lib/new-content.ts';

test('warsawIso writes Warsaw wall time with the right offset in winter and summer', () => {
  assert.equal(warsawIso(new Date('2026-12-13T13:05:09Z')), '2026-12-13T14:05:09+01:00');
  assert.equal(warsawIso(new Date('2026-07-01T10:00:00Z')), '2026-07-01T12:00:00+02:00');
  assert.equal(warsawIso(new Date('2026-12-31T23:30:00Z')), '2027-01-01T00:30:00+01:00');
});

test('buildPost: file name, front matter, draft and mdx', () => {
  const { file, content } = buildPost({ title: 'Hello, "World"!', now: new Date('2026-12-13T13:05:09Z'), categories: ['Software', 'Architecture'], tags: ['job'], draft: true, mdx: true });
  assert.equal(file, '2026-12-13-hello-world.mdx');
  assert.match(content, /^---\ntitle: "Hello, \\"World\\"!"\ndate: 2026-12-13T14:05:09\+01:00\n/);
  assert.match(content, /categories: \[ Software, Architecture \]\n/);
  assert.match(content, /published: false\n---\n\n$/);
});

test('buildProject: defaults and optional links', () => {
  const { file, content } = buildProject({ title: 'Herdr Mod', now: new Date('2026-12-13T13:05:09Z'), repo: 'https://github.com/x/y' });
  assert.equal(file, '2026-12-13-herdr-mod.md');
  assert.match(content, /status: idea\nkind: tool\nrepo: https:\/\/github.com\/x\/y\n/);
});

test('titles without letters or digits are rejected; lists are split and trimmed', () => {
  assert.throws(() => buildPost({ title: '!!!', now: new Date() }));
  assert.deepEqual(splitList(' a, b ,,c'), ['a', 'b', 'c']);
});
