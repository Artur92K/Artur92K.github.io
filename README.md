# patodev blog (Astro)

- `npm run dev` : dev server. The `predev` hook builds the Pagefind index into `public/pagefind` (git-ignored) if missing.
- `npm run index` : rebuild that dev index after changing posts (builds to a temp dir, then runs Pagefind).
- `npm run build` : `astro build` then `pagefind --site dist` (production index, posts only via `data-pagefind-body`).

Search opens with `/` or Ctrl/Cmd+K. The left panel lists 10 posts per page (`/`, `/page/2/`, ...); `/archives/` lists all posts by year.
