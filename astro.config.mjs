// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import { rehypeLinks } from './src/plugins/rehype-links.ts';
import { remarkReadingTime } from './src/plugins/remark-reading-time.ts';
import { nofollowHosts, siteHost } from './src/data/site.ts';
import { url } from './src/lib/url.ts';

export default defineConfig({
  site: 'https://patodev.pl',
  trailingSlash: 'always',
  integrations: [mdx()],
  // Pages live manually under src/pages/en/. Old root URLs are redirect pages (src/pages/*, see src/lib/legacy.ts).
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
      remarkPlugins: [remarkReadingTime],
      rehypePlugins: [
        [rehypeLinks, { siteHost, nofollowHosts, localizePrefixes: ['/posts/'], localize: url }],
      ],
    }),
  },
});
