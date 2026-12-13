import type { Element, Root } from 'hast';
import { visit } from 'unist-util-visit';

export interface RehypeLinksOptions {
  /** Hostname of this site; links to it (or root-relative) are internal. */
  siteHost: string;
  /** External hosts (and their subdomains) whose links get `rel="nofollow"`. */
  nofollowHosts: readonly string[];
  /** Root-relative path prefixes of in-content links that need the locale prefix, e.g. `['/posts/']`. */
  localizePrefixes: readonly string[];
  /** Adds the locale prefix to a root-relative path; fragments and queries are kept. */
  localize: (path: string) => string;
}

const hostMatches = (host: string, list: readonly string[]): boolean =>
  list.some((h) => host === h.toLowerCase() || host.endsWith(`.${h.toLowerCase()}`));

function externalHost(href: string): string | undefined {
  if (!/^(?:https?:)?\/\//i.test(href)) return undefined;
  try {
    return new URL(href, 'https://placeholder.invalid').hostname.toLowerCase();
  } catch {
    return undefined;
  }
}

function addRel(node: Element, token: string): void {
  const current: unknown = node.properties['rel'];
  const tokens = Array.isArray(current) ? current.map(String) : typeof current === 'string' ? current.split(/\s+/) : [];
  if (!tokens.includes(token)) tokens.push(token);
  node.properties['rel'] = tokens.filter(Boolean);
}

/**
 * Rendered-HTML only (the Markdown source is untouched):
 * - `rel="nofollow"` on links to hosts from `nofollowHosts`,
 * - locale prefix on root-relative `/posts/...` links (fragment kept).
 * Links get no `target`/`rel="noopener"`: the old Jekyll/Chirpy site did not add them either.
 */
export function rehypeLinks(options: RehypeLinksOptions) {
  const own = options.siteHost.toLowerCase();
  return (tree: Root): void => {
    visit(tree, 'element', (node: Element) => {
      if (node.tagName !== 'a') return;
      const href = node.properties['href'];
      if (typeof href !== 'string') return;
      const host = externalHost(href);
      if (host) {
        if (host !== own && hostMatches(host, options.nofollowHosts)) addRel(node, 'nofollow');
      } else if (href.startsWith('/') && !href.startsWith('//') && options.localizePrefixes.some((p) => href.startsWith(p))) {
        node.properties['href'] = options.localize(href);
      }
    });
  };
}
