// Keep the same relative URLs as the source tree. Only dist/ is public.
import { copyFileSync, lstatSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'dist');
const modules = readdirSync(root).filter(name => /^[a-z0-9-]+\.js$/i.test(name));
const files = [
  'index.html', 'style.css', ...modules,
  'docs/floor.html', 'docs/floor.js',
  'docs/reading.html', 'docs/expedition.js',
  'docs/swamp.html', 'docs/M0-M1.png',
];

for (const file of files) {
  if (!lstatSync(join(root, file)).isFile()) throw new Error(`Expected a regular file: ${file}`);
}

// A removed module must disappear on the next build, even with a warm cache.
rmSync(output, { recursive: true, force: true });
mkdirSync(join(output, 'docs'), { recursive: true });
for (const file of files) copyFileSync(join(root, file), join(output, file));
console.log(`Packaged ${files.length} files in dist/`);
