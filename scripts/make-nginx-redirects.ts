// Generates nginx/redirects.conf: a real 301 for every URL of the old Jekyll site (src/data/legacy-urls.ts) -> its /en/ page.
// The container nginx `include`s this file (see the Dockerfile in the vps-playbook). /feed.xml is NOT redirected: it is served directly.
// Usage: node scripts/make-nginx-redirects.ts [--check]   (--check fails when the committed file is stale)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { legacyUrls } from '../src/data/legacy-urls.ts';
import { nginxRedirects } from '../src/lib/nginx-redirects.ts';

const target = fileURLToPath(new URL('../nginx/redirects.conf', import.meta.url));
const conf = nginxRedirects(legacyUrls);

if (process.argv.includes('--check')) {
  if (!existsSync(target) || readFileSync(target, 'utf8') !== conf) {
    console.error('nginx/redirects.conf is stale: run `node scripts/make-nginx-redirects.ts`');
    process.exit(1);
  }
  console.log(`nginx/redirects.conf is up to date (${legacyUrls.length} redirects)`);
} else {
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, conf);
  console.log(`wrote nginx/redirects.conf (${legacyUrls.length} redirects)`);
}
