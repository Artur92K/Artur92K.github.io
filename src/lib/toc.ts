import type { MarkdownHeading } from 'astro';
import type { NavIcon } from './nav-icons';

/** A table-of-contents entry: a heading, optionally with a small logo shown before its text (About page). */
export interface TocItem extends MarkdownHeading {
  /** Small line icon shown before the text (key of navIcons). */
  icon?: NavIcon;
  logo?: string;
}

/** A top-level entry with the `h3` entries that follow it (until the next `h2`). */
export interface TocGroup { item: TocItem; children: TocItem[] }

/** Groups a flat heading list into sections: each `h2` collects the `h3` after it; an `h3` with no `h2` before it stands alone. */
export function groupToc(items: readonly TocItem[]): TocGroup[] {
  const groups: TocGroup[] = [];
  for (const item of items) {
    const last = groups.at(-1);
    if (item.depth === 3 && last && last.item.depth === 2) last.children.push(item);
    else groups.push({ item, children: [] });
  }
  return groups;
}
