import { execFileSync } from 'node:child_process';

const cache = new Map<string, Date | undefined>();

/**
 * Port of Jekyll's `_plugins/posts-lastmod-hook.rb`: when a file has more than one commit,
 * the newest commit date is its last modification; otherwise `undefined`.
 * History is followed across renames (`git log --follow`); commits whose hash starts with one
 * of `ignoreRevs` are skipped. Needs git history at build time: in a shallow clone or without
 * git the result is `undefined` (no "Updated" line). Results are cached per process.
 */
export function gitLastModified(file: string, ignoreRevs: readonly string[] = []): Date | undefined {
  const key = `${file}\0${ignoreRevs.join()}`;
  if (cache.has(key)) return cache.get(key);
  let result: Date | undefined;
  try {
    const out = execFileSync('git', ['log', '--follow', '--format=%H %aI', '--', file], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    const dates = out
      .split('\n')
      .filter(Boolean)
      .map((line) => line.split(' '))
      .filter(([hash]) => hash !== undefined && !ignoreRevs.some((r) => hash.startsWith(r)))
      .map(([, iso]) => new Date(iso ?? ''))
      .filter((d) => !Number.isNaN(d.valueOf()));
    if (dates.length > 1) result = new Date(Math.max(...dates.map((d) => d.valueOf())));
  } catch {
    result = undefined;
  }
  cache.set(key, result);
  return result;
}
