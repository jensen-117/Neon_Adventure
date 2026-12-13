import test from 'node:test';
import assert from 'node:assert/strict';
import { suites, defaults, catalog, addresses, parseAddress, spin, turnRing, worldSize } from '../addresses.js';

test('all 79 words and 2,025 keys round trip across catalog edits', () => {
  assert.equal(Object.values(suites).flat(2).length, 79);
  assert.equal(worldSize, 2025);
  assert.equal(new Set(Object.values(catalog).flat()).size, worldSize);
  for (const [biome, count] of Object.entries({ plains:648, forest:729, swamp:648 })) {
    const rings = suites[biome];
    assert.equal(catalog[biome].length, count);
    assert.ok(catalog[biome].includes(defaults[biome]));
    const renamed = rings.map(words => words.toReversed().map(w => ({ ...w, name:'Changed' })));
    assert.deepEqual(new Set(addresses(biome, renamed)), new Set(catalog[biome]));
    for (const key of catalog[biome]) {
      const address = parseAddress(key);
      assert.equal(address.key, key);
      address.words.forEach((word, i) => {
        assert.ok(word.name && word.hint && word.biome === biome && word.ring === i);
        const next = turnRing(address, i, -1);
        assert.notEqual(next.key, key);
        assert.equal(turnRing(next, i, 1).key, key);
      });
    }
  }
  assert.equal(parseAddress(defaults.swamp).name, 'Murky Humid Bayou');
});

test('malformed, foreign and misplaced words fail closed', () => {
  for (const key of [null, 5, '', 'swamp/murky/humid', 'swamp/humid/murky/bayou',
    'swamp/murky/humid/bayou/', 'forest/murky/humid/bayou', 'constructor/x/y/z'])
    assert.equal(parseAddress(key), null);
});

test('spin prefers fresh addresses, excludes current and handles exhausted rings', () => {
  const keys = addresses('swamp', suites.swamp.map((ring, i) => ring.slice(0, i ? 1 : 3)));
  const [current, old, fresh] = keys;
  const visited = new Set([old]);
  assert.equal(spin(keys, current, visited, () => 0.84), fresh);
  assert.equal(spin(keys, current, visited, () => 0.85), old);
  assert.equal(spin(keys, current, new Set(keys), () => 0), old);
  assert.equal(spin([current], current, visited), current);
  assert.equal(spin([], current, visited), null);
  assert.deepEqual([...visited], [old]);
});
