import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

// YAML reads a zone-less timestamp as UTC, which can move a post to the wrong day in Warsaw: dates must carry an offset.
test('post and project dates in front matter carry a UTC offset or are date-only', () => {
  for (const dir of ['src/content/posts', 'src/content/projects']) {
    for (const name of readdirSync(dir)) {
      const text = readFileSync(`${dir}/${name}`, 'utf8');
      for (const key of ['date', 'lastModified']) {
        const value = new RegExp(`^${key}:\\s*(\\S+)`, 'm').exec(/^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1] ?? '')?.[1];
        if (!value) continue;
        assert.match(value, /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2}))?$/, `${dir}/${name}: ${key}: ${value}`);
      }
    }
  }
});
