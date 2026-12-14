import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

test('Wrangler builds a clean static site from the game and Workshop files', t => {
  const source = fileURLToPath(new URL('../', import.meta.url));
  const root = mkdtempSync(join(tmpdir(), 'neon-site-'));
  t.after(() => rmSync(root, {recursive:true, force:true}));
  const config = JSON.parse(readFileSync(join(source, 'wrangler.jsonc'), 'utf8'));
  assert.equal(config.assets.directory, './dist');
  assert.deepEqual(config.previews, {});
  assert.equal(config.build.command, 'node tools/build.mjs');
  const output = join(root, 'dist');
  const runtime = ['index.html','style.css','ui.js','compass.js','compass-preview.js','docs'];
  for (const name of [...runtime, 'tools/build.mjs', 'START_HERE.md', 'tests/compass.mjs']) {
    cpSync(join(source, name), join(root, name), {recursive:true});
  }
  const build = () => execFileSync(process.execPath, [join(root, 'tools/build.mjs')], {cwd:tmpdir()});
  build();
  writeFileSync(join(output, 'retired.js'), 'stale');
  build();
  for (const name of [...runtime.slice(0,-1), 'docs/floor.html','docs/swamp.html','docs/reading.html','docs/expedition.js']) {
    assert.deepEqual(readFileSync(join(output, name)), readFileSync(join(source, name)));
  }
  for (const name of ['retired.js','tests','tools','START_HERE.md']) {
    assert.equal(existsSync(join(output, name)), false, name);
  }
});
