import type { MarkdownHeading } from 'astro';
import type { NavIcon } from './nav-icons';

/** A table-of-contents entry: a heading, optionally with a small logo shown before its text (About page). */
export interface TocItem extends MarkdownHeading {
  /** Small line icon shown before the text (key of navIcons). */
  icon?: NavIcon;
  logo?: string;
}
