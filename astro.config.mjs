// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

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
  },
});
