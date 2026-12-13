// Copies the cover images named in front matter from public/assets/images/ to src/assets/covers/ so that `astro:assets` can optimise them.
// The originals in public/ stay untouched (their URLs are public and kept 1:1); the copies are generated and git-ignored.
import { copyFile, mkdir, readdir, readFile, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const src = new URL('../public/assets/images/', import.meta.url);
const dest = new URL('../src/assets/covers/', import.meta.url);
const content = new URL('../src/content/', import.meta.url);
const raster = /\.(png|jpe?g|webp)$/i;

/** Files named by `image.path` in front matter (only those are needed: unused copies would still end up in dist/). */
async function usedCovers() {
  const used = new Set();
  for (const f of await readdir(content, { recursive: true })) {
    if (!/\.mdx?$/.test(f)) continue;
    const head = (await readFile(new URL(f, content), 'utf8')).split(/^---\s*$/m)[1] ?? '';
    for (const m of head.matchAll(/^\s+path:\s*["']?\/assets\/images\/([^"'\s]+)/gm)) used.add(m[1]);
  }
  return used;
}

await mkdir(dest, { recursive: true });
const used = await usedCovers();
const wanted = (await readdir(src)).filter((f) => raster.test(f) && used.has(f));
let copied = 0;
for (const f of wanted) {
  const from = new URL(f, src);
  const to = new URL(f, dest);
  const same = await readFile(to).then(async (b) => b.equals(await readFile(from)), () => false);
  if (!same) {
    await copyFile(fileURLToPath(from), fileURLToPath(to));
    copied++;
  }
}
for (const f of await readdir(dest)) {
  if (!wanted.includes(f) && raster.test(f)) await rm(new URL(f, dest));
}
console.log(`sync-covers: ${wanted.length} images, ${copied} copied`);
