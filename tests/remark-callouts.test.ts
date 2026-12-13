import assert from 'node:assert/strict';
import { test } from 'node:test';
import rehypeStringify from 'rehype-stringify';
import remarkDirective from 'remark-directive';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { remarkCallouts } from '../src/plugins/remark-callouts.ts';

const html = (md: string): string =>
  String(unified().use(remarkParse).use(remarkDirective).use(remarkCallouts).use(remarkRehype).use(rehypeStringify).processSync(md));
/** Whitespace between block elements is irrelevant for rendering. */
const compact = (s: string): string => s.replace(/>\s+</g, '><');

test('each kind renders the Callout.astro markup with its default label', () => {
  for (const [kind, label] of [['info', 'Info'], ['tip', 'Tip'], ['warn', 'Warn'], ['error', 'Error']] as const) {
    assert.equal(
      compact(html(`:::${kind}\nText with \`code\`\n:::`)),
      `<aside class="callout ${kind}" role="note"><p class="mono tag">${label}</p><div class="body"><p>Text with <code>code</code></p></div></aside>`,
    );
  }
});

test('optional [Label] replaces the default label and is not part of the body', () => {
  assert.equal(
    compact(html(':::warn[Careful]\nBody\n:::')),
    '<aside class="callout warn" role="note"><p class="mono tag">Careful</p><div class="body"><p>Body</p></div></aside>',
  );
});

test('multiple blocks stay inside the body; unknown directives are untouched', () => {
  assert.match(compact(html(':::tip\nOne\n\n- two\n:::')), /<div class="body"><p>One<\/p><ul><li>two<\/li><\/ul><\/div>/);
  assert.doesNotMatch(html(':::other\nx\n:::'), /callout/);
});

test('text directive lookalikes stay literal text', () => {
  assert.equal(html('Use JUnit:suspend support'), '<p>Use JUnit:suspend support</p>');
});
