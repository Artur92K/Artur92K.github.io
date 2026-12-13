// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { postLastmods } from './src/lib/sitemap-lastmod.ts';
import { unified } from '@astrojs/markdown-remark';
import { rehypeLinks } from './src/plugins/rehype-links.ts';
import { rehypeImg } from './src/plugins/rehype-img.ts';
import remarkDirective from 'remark-directive';
import { remarkCallouts } from './src/plugins/remark-callouts.ts';
import { remarkReadingTime } from './src/plugins/remark-reading-time.ts';
import { features, nofollowHosts, siteHost, siteUrl } from './src/data/site.ts';
import { legacyRedirects, url } from './src/lib/url.ts';

const lastmods = postLastmods(siteUrl);

/** Old Google-known address: /sitemap.xml = copy of the generated sitemap-index.xml (which points at sitemap-0.xml). Must run after sitemap(). */
const sitemapAlias = () => ({
  name: 'sitemap-xml-alias',
  hooks: {
    /** @param {{ dir: URL }} options */
    'astro:build:done': async ({ dir }) => {
      await copyFile(fileURLToPath(new URL('sitemap-index.xml', dir)), fileURLToPath(new URL('sitemap.xml', dir)));
    },
  },
});

export default defineConfig({
  site: siteUrl,
  trailingSlash: 'always',
  redirects: legacyRedirects(features),
  integrations: [
    mdx(),
    sitemap({
      // Only the real /en/ pages: root redirect stubs, 404 and the feed endpoint stay out.
      filter: (page) => {
        const { pathname } = new URL(page);
        return pathname.startsWith('/en/') && (features.projects || !pathname.startsWith('/en/projects/'));
      },
      serialize: (item) => {
        const lastmod = lastmods.get(item.url);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
    sitemapAlias(),
  ],
  // Pages live manually under src/pages/en/. Old root URLs are redirect pages (`redirects` option, see legacyRedirects in src/lib/url.ts).
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
    // 'manual': Astro's i18n middleware (prefixDefaultLocale: true) answers 404 for every non-/en/ route, which would
    // also kill the root redirect pages. Routing is the src/pages/en/ folder + src/lib/url.ts.
    routing: 'manual',
  },
  markdown: {
    shikiConfig: { theme: 'vitesse-black', wrap: false },
    // Sätteri (default) has no rehype plugins; unified() keeps Shiki, GFM, smartypants defaults.
    processor: unified({
      remarkPlugins: [remarkReadingTime, remarkDirective, remarkCallouts],
      rehypePlugins: [
        [rehypeLinks, { siteHost, nofollowHosts, localizePrefixes: ['/posts/'], localize: url }],
        [rehypeImg, { publicDir: fileURLToPath(new URL('./public', import.meta.url)) }],
      ],
    }),
  },
});
