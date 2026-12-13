import { readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import type { Element, Root } from 'hast';
import { visit } from 'unist-util-visit';

export interface RehypeImgOptions {
  /** Absolute path of the `public/` directory; `/assets/x.png` is read from `<publicDir>/assets/x.png`. */
  publicDir: string;
  /** Root-relative prefix that marks local images handled by this plugin. */
  prefix?: string;
}

export interface Size {
  width: number;
  height: number;
}

/** Reads width/height from the file header of a PNG, JPEG, GIF or WebP; `undefined` for anything else. */
export function imageSize(buf: Uint8Array): Size | undefined {
  const b = Buffer.from(buf.buffer, buf.byteOffset, buf.byteLength);
  // PNG: signature, then IHDR (width, height as big-endian u32 at 16 and 20).
  if (b.length >= 24 && b.readUInt32BE(0) === 0x89504e47 && b.toString('ascii', 12, 16) === 'IHDR') {
    return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  }
  // GIF: logical screen size, little-endian u16 at 6 and 8.
  if (b.length >= 10 && b.toString('ascii', 0, 3) === 'GIF') {
    return { width: b.readUInt16LE(6), height: b.readUInt16LE(8) };
  }
  // JPEG: walk the segments up to a start-of-frame marker.
  if (b.length >= 4 && b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) return undefined;
      const marker = b[i + 1] ?? 0;
      if (marker === 0xff) { i += 1; continue; }
      const isSof = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
      if (isSof) return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) };
      i += 2 + b.readUInt16BE(i + 2);
    }
    return undefined;
  }
  // WebP: RIFF container with a VP8 / VP8L / VP8X chunk.
  if (b.length >= 30 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const kind = b.toString('ascii', 12, 16);
    if (kind === 'VP8X') return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
    if (kind === 'VP8 ') return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
    if (kind === 'VP8L') {
      const bits = b.readUInt32LE(21);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
  }
  return undefined;
}

/**
 * Rendered-HTML only (the Markdown source is untouched). For `<img>` pointing at local files under `prefix`
 * (default `/assets/`): adds `loading="lazy"`, `decoding="async"` and the intrinsic `width`/`height`
 * (read from the file in public/) unless the element already has them, so the browser reserves space (no CLS).
 * External images and unreadable files are left alone.
 */
export function rehypeImg(options: RehypeImgOptions) {
  const prefix = options.prefix ?? '/assets/';
  const root = resolve(options.publicDir);
  const cache = new Map<string, Size | undefined>();

  const sizeOf = (src: string): Size | undefined => {
    const clean = src.split(/[?#]/)[0] ?? '';
    if (cache.has(clean)) return cache.get(clean);
    let size: Size | undefined;
    try {
      const file = resolve(root, `.${decodeURIComponent(clean)}`);
      if (file.startsWith(root + sep)) size = imageSize(readFileSync(file));
    } catch {
      size = undefined;
    }
    cache.set(clean, size);
    return size;
  };

  return (tree: Root): void => {
    visit(tree, 'element', (node: Element) => {
      if (node.tagName !== 'img') return;
      const src = node.properties['src'];
      if (typeof src !== 'string' || !src.startsWith(prefix)) return;
      node.properties['loading'] ??= 'lazy';
      node.properties['decoding'] ??= 'async';
      if (node.properties['width'] === undefined && node.properties['height'] === undefined) {
        const size = sizeOf(src);
        if (size) {
          node.properties['width'] = size.width;
          node.properties['height'] = size.height;
        }
      }
    });
  };
}
