import assert from 'node:assert/strict';
import { test } from 'node:test';
import { relatedPosts, seriesInfo, type RelatedCandidate, type SeriesDef } from '../src/lib/post-relations.ts';

const list: SeriesDef[] = [{ id: 's', title: 'S', posts: ['a', 'b', 'c'] }];
const map = (ids: string[]) => new Map(ids.map((id) => [id, { id }]));

test('seriesInfo orders and links neighbours', () => {
  const mid = seriesInfo('b', map(['a', 'b', 'c']), list);
  assert.equal(mid?.index, 1);
  assert.equal(mid?.total, 3);
  assert.equal(mid?.prev?.id, 'a');
  assert.equal(mid?.next?.id, 'c');
  assert.equal(seriesInfo('a', map(['a', 'b', 'c']), list)?.prev, undefined);
  assert.equal(seriesInfo('c', map(['a', 'b', 'c']), list)?.next, undefined);
});

test('seriesInfo ignores unpublished posts and non-members', () => {
  const info = seriesInfo('c', map(['a', 'c']), list);
  assert.equal(info?.total, 2);
  assert.equal(info?.prev?.id, 'a');
  assert.equal(seriesInfo('b', map(['a', 'c']), list), undefined);
  assert.equal(seriesInfo('x', map(['x']), list), undefined);
});

const post = (id: string, day: number, categories: string[], tags: string[]): RelatedCandidate => ({ id, date: new Date(2026, 0, day), categories, tags });
const id = (p: RelatedCandidate) => p;

test('relatedPosts scores 2 x categories + tags, excludes self/series, ties go to newer, caps at 3', () => {
  const cur = post('cur', 1, ['A', 'B'], ['x', 'y']);
  const all = [
    cur,
    post('both', 2, ['A', 'B'], []),
    post('cat1tag2', 3, ['A'], ['x', 'y']),
  post('tag1', 4, [], ['x']),
  post('none', 5, ['Z'], ['q']),
  post('sib', 6, ['A', 'B'], ['x', 'y']),
  post('low', 7, [], ['y']),
  ];
  const out = relatedPosts(cur, all, id, new Set(['sib']));
  assert.deepEqual(out.map((p) => p.id), ['cat1tag2', 'both', 'low']);
});

test('relatedPosts returns empty when nothing shared', () => {
  const cur = post('cur', 1, ['A'], ['x']);
  assert.deepEqual(relatedPosts(cur, [post('n', 2, ['B'], ['y'])], id), []);
});
