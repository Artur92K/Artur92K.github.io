import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { legacyUrls } from '../src/data/legacy-urls.ts';
import { nginxRedirects } from '../src/lib/nginx-redirects.ts';

test('nginxRedirects emits exact-match 301s for the slash and no-slash forms', () => {
  const out = nginxRedirects(['/', '/posts/a/']);
  assert.match(out, /^location = \/ \{ return 301 \/en\/; \}$/m);
  assert.match(out, /^location = \/posts\/a\/ \{ return 301 \/en\/posts\/a\/; \}$/m);
  assert.match(out, /^location = \/posts\/a \{ return 301 \/en\/posts\/a\/; \}$/m);
});

test('feed.xml is never redirected (subscribers keep the old address)', () => {
  assert.doesNotMatch(nginxRedirects(legacyUrls), /feed\.xml/);
});

test('committed nginx/redirects.conf matches legacy-urls.ts', { skip: !existsSync('nginx/redirects.conf') }, () => {
  assert.equal(readFileSync('nginx/redirects.conf', 'utf8'), nginxRedirects(legacyUrls));
});

// Build check: every 301 target is a real page in the built site.
test('every redirect target exists in dist/', { skip: !existsSync('nginx/redirects.conf') || !existsSync('dist/en/index.html') }, () => {
  const targets = [...readFileSync('nginx/redirects.conf', 'utf8').matchAll(/return 301 (\S+);/g)].map((m) => m[1] ?? '');
  assert.ok(targets.length > 20);
  for (const t of targets) assert.ok(existsSync(`dist${t}index.html`), `missing ${t}`);
});
