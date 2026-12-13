import type { APIContext } from 'astro';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { render } from 'astro:content';
import { site, siteUrl } from '../data/site';
import { feedHtml } from './feed-html';
import { getPosts } from './posts';
import { postPath, url } from './url';

/**
 * Atom like the old jekyll-feed output (same elements, same order; <content> now carries the rendered post as escaped HTML), so readers keep their history:
 * - entry <id> keeps the OLD address `https://patodev.pl/posts/<slug>/` (readers dedupe by id); <link> is the new /en/ URL.
 * - <updated> = lastModified, else date (never the build time), so the feed is reproducible.
 */
const escapeXml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
/** `2026-10-18T07:00:00+00:00`, the format jekyll-feed used. */
const atomDate = (d: Date): string => d.toISOString().replace(/\.\d{3}Z$/, '+00:00');
/** The old feed named the author "ArturK" (Chirpy social name), not the site name "Artur K"; kept for reader continuity. */
const authorName = 'ArturK';

/** Atom feed response; `selfPath` is the address it is served at (`/feed.xml` is the old, subscribed one, `/en/feed.xml` the new one; same content). */
export async function buildFeed(context: APIContext, selfPath: string): Promise<Response> {
  const origin = (context.site ?? new URL(siteUrl)).origin;
  const posts = (await getPosts()).filter((post) => post.data.feed);
  // Rendered through the Container API (https://docs.astro.build/en/reference/container-reference/), so remark/rehype plugins apply.
  const container = await AstroContainer.create();
  const entries = await Promise.all(posts.map(async (post) => {
    const link = `${origin}${postPath(post.id)}`;
    return {
      title: post.data.title,
      link,
      id: `${origin}/posts/${post.id}/`,
      published: post.data.date,
      updated: post.data.lastModified ?? post.data.date,
      post,
      html: feedHtml(await container.renderToString((await render(post)).Content), origin, link),
    };
  }));
  const feedUpdated = entries.reduce((max, e) => (e.updated > max ? e.updated : max), new Date(0));
  const entryXml = entries
    .map(
      (e) => `  <entry>
    <title>${escapeXml(e.title)}</title>
    <link href="${escapeXml(e.link)}" rel="alternate" type="text/html" title="${escapeXml(e.title)}"/>
    <published>${atomDate(e.published)}</published>
    <updated>${atomDate(e.updated)}</updated>
    <id>${escapeXml(e.id)}</id>
    <content type="html">${escapeXml(e.html)}</content>
    <author>
      <name>${authorName}</name>
    </author>
${[...new Set(e.post.data.categories)].map((c) => `    <category term="${escapeXml(c)}"/>\n`).join('')}    <summary>${escapeXml(e.post.data.description)}</summary>
  </entry>`,
    )
    .join('\n');
  const xml = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <id>${origin}/</id>
  <title>${escapeXml(site.name)}</title>
  <subtitle>${escapeXml(site.tagline)}</subtitle>
  <updated>${atomDate(feedUpdated)}</updated>
  <author>
    <name>${authorName}</name>
    <uri>${origin}/</uri>
  </author>
  <link rel="self" type="application/atom+xml" href="${origin}${selfPath}"/>
  <link rel="alternate" type="text/html" hreflang="en" href="${origin}${url('/')}"/>
  <generator uri="https://astro.build/">Astro</generator>
  <rights>© ${feedUpdated.getUTCFullYear()} ${authorName}</rights>
  <icon>${origin}/assets/img/favicons/favicon.ico</icon>
${entryXml}
</feed>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' } });
}
