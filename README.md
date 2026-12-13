# patodev blog (Astro)

- `npm run dev` : dev server. The `predev` hook builds the Pagefind index into `public/pagefind` (git-ignored) if missing.
- `npm run index` : rebuild that dev index after changing posts (builds to a temp dir, then runs Pagefind).
- `npm run build` : `astro build` then `pagefind --site dist` (production index, posts only via `data-pagefind-body`).

Search opens with `/` or Ctrl/Cmd+K. The left panel lists 10 posts per page (`/en/`, `/en/page/2/`, ...); `/en/archives/` lists all posts by year.

## URLs and i18n

- The whole site lives under `/en/` (`src/pages/en/`, `i18n.routing: 'manual'` plus a no-op `src/middleware.ts`). Build every internal link with `url()` from `src/lib/url.ts`; `/pagefind/`, `/assets/` and (later) `/sitemap.xml`, `/robots.txt` stay at the root.
- Old root URLs (`/`, `/posts/<slug>/`, `/categories/...`, `/tags/...`, `/projects/...`, `/archives/`, `/about-me/`, `/page/N/`, `/feed.xml`) are thin redirect pages in `src/pages/*` generated from the collections (`getStaticPaths`). Locally they are `meta refresh` + `noindex` + canonical; real 301s belong in Nginx.
- `npm run build && npm run check:urls` : compares the old `https://patodev.pl/sitemap.xml` with `dist/` (every old URL must redirect to an existing `/en/` page; reports slug differences). Needs Node >= 22.18 (native TypeScript).
