import { slugify, type Post } from './posts';
import { categorySlugPath, tagPath } from './url';

/** URL slug of a category name (same rule as tags: lowercase, non-alphanumerics -> '-'). */
export function categorySlug(name: string): string {
  return slugify(name);
}

export function categoryPath(name: string): string {
  return categorySlugPath(categorySlug(name));
}

/** `/tags/<slug>/` for a tag name. */
export function tagPathOf(name: string): string {
  return tagPath(slugify(name));
}

/** One node of the two-level category tree (`categories: [Top, Sub]`). */
export interface CategoryNode {
  name: string;
  slug: string;
  /** Posts under this node (for a top-level node: it and all its subcategories), newest first. */
  posts: Post[];
  /** Top-level only: posts filed directly under it, with no second level. */
  direct: Post[];
  /** Top-level only: subcategories, alphabetical. */
  children: CategoryNode[];
}

/** A flat `/categories/<slug>/` page: every post that has the category at ANY level, as the old Jekyll site did. */
export interface CategoryPage {
  name: string;
  slug: string;
  posts: Post[];
  /** Top-level categories this one appears under (empty when it is top-level itself). */
  parents: Array<{ name: string; slug: string }>;
  /** Subcategories of this category (empty for a subcategory). */
  children: Array<{ name: string; slug: string; count: number }>;
}

const byName = (a: { name: string }, b: { name: string }) =>
  a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });

/** Build the tree from posts (expected newest first). Levels beyond the second are ignored. */
export function buildCategoryTree(posts: Post[]): CategoryNode[] {
  const tops = new Map<string, CategoryNode>();
  for (const post of posts) {
    const [top, sub] = post.data.categories;
    if (!top) continue;
    const topSlug = categorySlug(top);
    const node = tops.get(topSlug) ?? { name: top, slug: topSlug, posts: [], direct: [], children: [] };
    tops.set(topSlug, node);
    node.posts.push(post);
    if (!sub) {
      node.direct.push(post);
      continue;
    }
    const subSlug = categorySlug(sub);
    let child = node.children.find((c) => c.slug === subSlug);
    if (!child) {
      child = { name: sub, slug: subSlug, posts: [], direct: [], children: [] };
      node.children.push(child);
    }
    child.posts.push(post);
  }
  const result = [...tops.values()].sort(byName);
  for (const node of result) node.children.sort(byName);
  return result;
}

/** Flat pages, one per distinct slug across both levels (so "Career" under IT and AI is one page). */
export function buildCategoryPages(posts: Post[]): CategoryPage[] {
  const pages = new Map<string, CategoryPage>();
  const page = (name: string, slug: string) => {
    let p = pages.get(slug);
    if (!p) {
      p = { name, slug, posts: [], parents: [], children: [] };
      pages.set(slug, p);
    }
    return p;
  };
  const add = (p: CategoryPage, post: Post) => {
    if (!p.posts.includes(post)) p.posts.push(post);
  };
  for (const top of buildCategoryTree(posts)) {
    const tp = page(top.name, top.slug);
    for (const post of top.posts) add(tp, post);
    for (const child of top.children) {
      const cp = page(child.name, child.slug);
      for (const post of child.posts) add(cp, post);
      if (!cp.parents.some((x) => x.slug === top.slug)) cp.parents.push({ name: top.name, slug: top.slug });
      if (!tp.children.some((x) => x.slug === child.slug)) {
        tp.children.push({ name: child.name, slug: child.slug, count: child.posts.length });
      }
    }
  }
  for (const p of pages.values()) {
    p.posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
    p.children.sort(byName);
    p.parents.sort(byName);
  }
  return [...pages.values()].sort(byName);
}

/** Filter tokens for a post, e.g. ["software", "software/kotlin"]; used by the archive filter. */
export function categoryTokens(post: Post): string[] {
  const [top, sub] = post.data.categories;
  if (!top) return [];
  const t = categorySlug(top);
  return sub ? [t, `${t}/${categorySlug(sub)}`] : [t];
}
