import { defineMiddleware } from 'astro:middleware';

// Required by `i18n.routing: 'manual'` (astro.config.mjs). Routing is src/pages/en/ + src/lib/url.ts, so nothing to do here.
export const onRequest = defineMiddleware((_context, next) => next());
