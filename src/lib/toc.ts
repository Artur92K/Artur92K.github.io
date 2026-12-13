import type { MarkdownHeading } from 'astro';

/** A table-of-contents entry: a heading, optionally with a small logo shown before its text (About page). */
export interface TocItem extends MarkdownHeading {
  logo?: string;
  /** The logo is light-coloured: show it on a dark tile. */
  logoOnDark?: boolean;
}
