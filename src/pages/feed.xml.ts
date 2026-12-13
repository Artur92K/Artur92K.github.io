import type { APIContext } from 'astro';
import { buildFeed } from '../lib/feed';

// The address existing subscribers use. Served directly (200, same content as /en/feed.xml), never redirected, so no reader loses its subscription.
export const GET = (context: APIContext) => buildFeed(context, '/feed.xml');
