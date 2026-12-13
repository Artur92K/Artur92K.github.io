import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import type { Element, Root } from 'hast';
import { imageSize, rehypeImg } from '../src/plugins/rehype-img.ts';

const publicDir = fileURLToPath(new URL('../public', import.meta.url));
const img = (props: Element['properties']): Element => ({ type: 'element', tagName: 'img', properties: props, children: [] });
const run = (...nodes: Element[]): Element[] => {
  const tree: Root = { type: 'root', children: nodes };
  rehypeImg({ publicDir })(tree);
  return nodes;
};

test('local image gets lazy, async and intrinsic size from the file header', () => {
  const [n] = run(img({ src: '/assets/images/umiejetnosci-jutra-ai-intro.png', alt: '' }));
  assert.equal(n?.properties['loading'], 'lazy');
  assert.equal(n?.properties['decoding'], 'async');
  assert.equal(n?.properties['width'], 1024);
  assert.equal(n?.properties['height'], 572);
});

test('existing loading/decoding/size are kept', () => {
  const [n] = run(img({ src: '/assets/images/img.png', loading: 'eager', decoding: 'sync', width: 10, height: 5 }));
  assert.equal(n?.properties['loading'], 'eager');
  assert.equal(n?.properties['decoding'], 'sync');
  assert.equal(n?.properties['width'], 10);
  assert.equal(n?.properties['height'], 5);
});

test('external, protocol-relative and non-asset images are untouched', () => {
  const nodes = run(img({ src: 'https://example.com/a.png' }), img({ src: '//cdn.example.com/a.png' }), img({ src: '/other/a.png' }));
  for (const n of nodes) assert.deepEqual(Object.keys(n.properties), ['src']);
});

test('missing file and path traversal: lazy/async only, no size', () => {
  const [missing, escape] = run(img({ src: '/assets/images/nope.png' }), img({ src: '/assets/../../package.json' }));
  assert.equal(missing?.properties['loading'], 'lazy');
  assert.equal(missing?.properties['width'], undefined);
  assert.equal(escape?.properties['width'], undefined);
});

test('imageSize: PNG, GIF, JPEG, WebP headers; garbage -> undefined', () => {
  const png = Buffer.alloc(24);
  png.writeUInt32BE(0x89504e47, 0);
  png.write('IHDR', 12, 'ascii');
  png.writeUInt32BE(300, 16);
  png.writeUInt32BE(200, 20);
  assert.deepEqual(imageSize(png), { width: 300, height: 200 });

  const gif = Buffer.alloc(10);
  gif.write('GIF89a', 0, 'ascii');
  gif.writeUInt16LE(64, 6);
  gif.writeUInt16LE(32, 8);
  assert.deepEqual(imageSize(gif), { width: 64, height: 32 });

  // SOI, APP0 (len 4), SOF0 (len 11): precision, height 100, width 150.
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0, 0xff, 0xc0, 0, 11, 8, 0, 100, 0, 150, 1, 0, 0, 0]);
  assert.deepEqual(imageSize(jpeg), { width: 150, height: 100 });

  const webp = Buffer.alloc(30);
  webp.write('RIFF', 0, 'ascii');
  webp.write('WEBP', 8, 'ascii');
  webp.write('VP8X', 12, 'ascii');
  webp.writeUIntLE(399, 24, 3);
  webp.writeUIntLE(199, 27, 3);
  assert.deepEqual(imageSize(webp), { width: 400, height: 200 });

  assert.equal(imageSize(Buffer.from('not an image at all, just text')), undefined);
});
