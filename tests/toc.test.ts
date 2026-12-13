import assert from 'node:assert/strict';
import { test } from 'node:test';
import { groupToc, type TocItem } from '../src/lib/toc.ts';

const h = (depth: 2 | 3, slug: string): TocItem => ({ depth, slug, text: slug });

test('groupToc: each h2 collects the h3 entries after it', () => {
  const groups = groupToc([h(2, 'a'), h(3, 'a1'), h(3, 'a2'), h(2, 'b'), h(2, 'c'), h(3, 'c1')]);
  assert.deepEqual(groups.map((g) => [g.item.slug, g.children.map((c) => c.slug)]), [['a', ['a1', 'a2']], ['b', []], ['c', ['c1']]]);
});

test('groupToc: an h3 with no h2 before it stands alone; following h3 stay its siblings', () => {
  const groups = groupToc([h(3, 'x'), h(3, 'y'), h(2, 'a'), h(3, 'a1')]);
  assert.deepEqual(groups.map((g) => [g.item.slug, g.children.length]), [['x', 0], ['y', 0], ['a', 1]]);
});

test('groupToc: empty input', () => {
  assert.deepEqual(groupToc([]), []);
});
