import { WORDS } from './words.js';

export const RINGS = ['Character', 'Terrain', 'Geography'];
export const defaults = {
  plains: 'plains/golden/rolling/prairie',
  forest: 'forest/verdant/canopied/woods',
  swamp: 'swamp/murky/humid/bayou',
};

export const suites = Object.fromEntries(Object.entries(WORDS).map(([biome, rings]) =>
  [biome, rings.map((words, ring) => words.map(([id, name, hint]) =>
    ({ id, name, hint, biome, ring })))]));

export function parseAddress(key) {
  if (typeof key !== 'string') return null;
  const [biome, ...ids] = key.split('/');
  if (!Object.hasOwn(suites, biome) || ids.length !== RINGS.length) return null;
  const words = ids.map((id, i) => suites[biome][i].find(word => word.id === id));
  return words.every(Boolean) ? { biome, key, words, name: words.map(w => w.name).join(' ') } : null;
}

// A restricted suite can later supply just the words learned by the adventurer.
export function addresses(biome, rings = suites[biome]) {
  const keys = [];
  for (const a of rings[0]) for (const b of rings[1]) for (const c of rings[2]) {
    keys.push([biome, a.id, b.id, c.id].join('/'));
  }
  return keys;
}

export const catalog = Object.fromEntries(Object.keys(suites).map(b => [b, addresses(b)]));
export const worldSize = Object.values(catalog).reduce((sum, keys) => sum + keys.length, 0);

export function turnRing(address, ring, step) {
  const options = suites[address.biome][ring];
  const current = options.findIndex(word => word.id === address.words[ring].id);
  const words = address.words.slice();
  words[ring] = options[(current + options.length + step) % options.length];
  return parseAddress([address.biome, ...words.map(w => w.id)].join('/'));
}

// Choose a pool first so the last unseen address still has a good chance.
export function spin(keys, current, visited, random = Math.random) {
  const fresh = [], familiar = [];
  for (const key of keys) {
    if (key !== current) (visited.has(key) ? familiar : fresh).push(key);
  }
  if (!fresh.length && !familiar.length) return keys[0] ?? null;
  const pool = fresh.length && (!familiar.length || random() < 0.85) ? fresh : familiar;
  return pool[Math.floor(random() * pool.length)];
}
