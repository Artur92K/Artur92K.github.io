import type { APIContext } from 'astro';
import { legacyTarget } from '../lib/legacy';

// Static build: an endpoint cannot emit a 301, so serve a meta-refresh stub. Real 301 comes from Nginx at deploy time.
export function GET(context: APIContext) {
  const rel = legacyTarget('/feed.xml').slice(0, -1);
  const abs = new URL(rel, context.site).href;
  return new Response(
    `<!doctype html>\n<title>Redirecting to: ${rel}</title>\n<meta http-equiv="refresh" content="0;url=${rel}">\n<meta name="robots" content="noindex">\n<link rel="canonical" href="${abs}">\n`,
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  );
}
