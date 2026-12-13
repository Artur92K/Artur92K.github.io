/** Pure helpers for series navigation and related posts (no astro:content, so they are unit-testable). */

export interface SeriesDef {
  id: string;
  title: string;
  posts: readonly string[];
}

export interface SeriesInfo<T> {
  series: SeriesDef;
  /** Zero-based position of the post among the published posts of the series. */
  index: number;
  total: number;
  prev: T | undefined;
  next: T | undefined;
}

/** Position of `postId` within its series, counting only published posts (`byId` holds the published ones). */
export function seriesInfo<T>(postId: string, byId: ReadonlyMap<string, T>, list: readonly SeriesDef[]): SeriesInfo<T> | undefined {
  const series = list.find((s) => s.posts.includes(postId));
  if (!series || !byId.has(postId)) return undefined;
  const members = series.posts.filter((id) => byId.has(id));
  const index = members.indexOf(postId);
  const prevId = members[index - 1];
  const nextId = members[index + 1];
  return {
    series,
    index,
    total: members.length,
    prev: prevId === undefined ? undefined : byId.get(prevId),
    next: nextId === undefined ? undefined : byId.get(nextId),
  };
}

export interface RelatedCandidate {
  id: string;
  date: Date;
  categories: readonly string[];
  tags: readonly string[];
}

const shared = (a: readonly string[], b: readonly string[]): number => {
  const left = new Set(a.map((s) => s.toLowerCase()));
  return [...new Set(b.map((s) => s.toLowerCase()))].filter((x) => left.has(x)).length;
};

/** Up to `limit` related posts: score = 2 x shared categories + shared tags; newer first on ties; zero scores dropped. */
export function relatedPosts<T>(current: RelatedCandidate, candidates: readonly T[], pick: (item: T) => RelatedCandidate, exclude: ReadonlySet<string> = new Set(), limit = 3): T[] {
  return candidates
    .map((item) => ({ item, p: pick(item) }))
    .filter(({ p }) => p.id !== current.id && !exclude.has(p.id))
    .map(({ item, p }) => ({ item, p, score: 2 * shared(current.categories, p.categories) + shared(current.tags, p.tags) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.p.date.valueOf() - a.p.date.valueOf() || a.p.id.localeCompare(b.p.id))
    .slice(0, limit)
    .map((x) => x.item);
}
