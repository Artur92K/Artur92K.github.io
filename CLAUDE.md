# CLAUDE.md

Guidance for Claude Code in this repository (patodev.pl blog, Astro). The owner writes in Polish: answer in Polish, keep code, comments and commit messages in English.

## Project
Static blog migrated from Jekyll/Chirpy to **Astro 7** (TypeScript strict, `astro/tsconfigs/strictest`). Everything is English under `/en/`; old root URLs redirect to `/en/...` (`src/data/legacy-urls.ts` -> `redirects` in `astro.config.mjs`). i18n is prepared (`src/i18n`, `url()` in `src/lib/url.ts`) but only `en` exists. Live on patodev.pl from `main`; the last Jekyll state is tagged `jekyll-final`. Deploy: GitHub Actions `Deploy VPS` in the vps-playbook repo (`tags=blog`, manual `workflow_dispatch`); the Dockerfile and container nginx config live in the vps-playbook (`templates/blog.Dockerfile.j2`, `templates/nginx-blog.conf.j2`); this repo supplies `nginx/redirects.conf` (`npm run nginx:redirects`, regenerate when `src/data/legacy-urls.ts` changes; a test fails when stale).

## Commands (Node from `.nvmrc`)
- `npm run dev` (port 4321; restart after changes to `astro.config.mjs`, content schemas or `src/data/site.ts` flags)
- `npm run new -- "Title" [--categories "A,B"] [--tags "x,y"] [--description ..] [--image /assets/images/..] [--draft] [--mdx]` creates a post
- `npm run new:project -- "Name" [--status active|idea|archived] [--kind mod|tool|oss|experiment] [--repo URL] [--href URL] [--tags ..] [--draft]` creates a project
- Quality gate before every commit: `npx astro check` (0 errors) + `npm test` + `npm run build`; also `npm run check:urls` when redirects, tags or categories change
- `npm run index` rebuilds the Pagefind snapshot used by dev search (`public/pagefind`, gitignored)

## Rules
- **Push and deploy only when the owner asks** (`main` is production: the blog is built from it on the VPS). Commit only when asked; end commit messages with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. Do not touch the vps-playbook repo or production unless asked.
- **Post bodies are 1:1** with the Jekyll originals: do not edit body text. Front matter and formatting fixes are fine. Known deviations are listed in `../rezultat.md`.
- **Do not guess.** Unknowns and decisions go to `../decyzje.md`; ask the owner when a choice is theirs.
- Code follows the official Astro docs; no `any`; helpers shared, not copy-pasted (`Icon.astro`, `TocLink.astro`, `src/lib/slug.ts`...).
- The owner checks visuals in a browser; no browser tools were available in past sessions, so say what is unverified.

## Content
- Posts: `src/content/posts/YYYY-MM-DD-slug.md(x)`; id/URL = slug without the date prefix. `date` is ISO with a UTC offset (`2026-10-18T09:00:00+02:00`); a test enforces it. `published: false` = draft. "Updated" shows only when `lastModified:` is set. Tags and categories are free-form (never delete or merge existing ones); categories are a 2-level tree.
- Callouts in `.md`: `:::warn` / `:::tip` / `:::info` / `:::error` (plugin `src/plugins/remark-callouts.ts`). Animated components (`Diagram`, `Steps`, `Reveal`) need `.mdx`: see `src/components/post/README.md`.
- Projects: `src/content/projects/*.md`, **hidden for now** by `features.projects = false` in `src/data/site.ts` (no tab, no pages, no redirects, not in the sitemap). Turn the flag on to show them.
- Series ("Greenfield vs Legacy") live in `src/data/series.ts`, not in front matter.
- About page data: `src/data/{experience,skills,certificates,conferences}.ts`; logos in `public/assets/{logos,icons/tech,icons/conf}` (brand marks used informationally, sources in `../decyzje.md`). New About sections are declared once in `sections` in `src/pages/en/about-me.astro`.
- Covers: originals stay in `public/assets/images/` (1:1 URLs); `scripts/sync-covers.mjs` copies the ones referenced by `image.path` to `src/assets/covers/` (gitignored) for `<picture>` AVIF/WebP/JPEG.

## Architecture notes
- Layout: `src/layouts/Base.astro` (top bar, side panel, scripts import `src/scripts/index.ts`, styles `src/styles/{global,shell}.css`). Side panel variants live in `src/components/side/`. Tokens (dark graphite `#1b1b1e`, violet accent) are in `global.css`.
- Design: minimal, dark, flat. No gradients, glow, glass, card shadows or emoji as icons (line SVG icons from `src/lib/nav-icons.ts` via `Icon.astro`).
- Markdown pipeline: Astro 7's default processor has no rehype, so `markdown.processor` is `unified()` from `@astrojs/markdown-remark` with plugins in `src/plugins/` (links `nofollow`/`/en/` rewrite, image sizes, reading time, callouts).
- Feed: Atom served directly (200, no redirect) at the OLD `/feed.xml` and at `/en/feed.xml` (same content, `src/lib/feed.ts`); entry `id`s keep the old `https://patodev.pl/posts/<slug>/` on purpose (readers deduplicate by id).
- Search: Pagefind, loaded lazily through `window.__loadPagefind` (inline script, because Vite dev refuses imports from `/public`). Only posts are indexed.
- Analytics (GA4 `G-CMZBRNR10H`) and giscus comments are production-only/lazy; giscus config copied 1:1 from the old blog (`src/data/comments.ts`).
