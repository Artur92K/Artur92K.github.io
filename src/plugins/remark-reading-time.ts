import type { Root } from 'mdast';
import { toString } from 'mdast-util-to-string';
import getReadingTime from 'reading-time';
import type { VFile } from 'vfile';

/** Words per minute of `reading-time` (200); code blocks count as text, like the rest of the body. */
export function minutesToRead(text: string): number {
  return Math.max(1, Math.ceil(Number(getReadingTime(text).minutes.toFixed(2))));
}

interface AstroFileData { astro?: { frontmatter?: Record<string, unknown> } }

/** Stores `minutesRead` in the Astro frontmatter (see docs.astro.build "Add reading time"). */
export function remarkReadingTime() {
  return (tree: Root, file: VFile): void => {
    // `import`/`export` statements of MDX files are not prose.
    const prose = { ...tree, children: tree.children.filter((n) => (n.type as string) !== 'mdxjsEsm') };
    const data = file.data as AstroFileData;
    const frontmatter = data.astro?.frontmatter;
    if (frontmatter) frontmatter['minutesRead'] = minutesToRead(toString(prose));
  };
}
