// Version one uses ASCII address and coordinate keys. Keep keys as identity,
// even when two pseudorandom streams happen to start with the same number.
export const VERSION = 1;

export function seedFor(key, stream = 'layout', version = VERSION) {
  const text = 'world/' + version + '/' + key + '/' + stream;
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function createRng(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function density(key) {
  const roll = createRng(seedFor(key, 'density'));
  const wild = roll() < 0.10;
  return { wild, count: wild ? 1 + Math.floor(roll()*15) : 4 + Math.floor(roll()*7) };
}

// Give the preferred site three additional tickets in the biome's draw.
const favorites = {
  meadow:'wild_camp', prairie:'merchant_train', pasture:'wild_camp', steppe:'warrens',
  expanse:'wild_camp', flats:'merchant_train', heath:'warrens', reach:'merchant_train',
  glade:'enchanted_copse', clearing:'merchant_train', grove:'old_growth', thicket:'warrens',
  copse:'enchanted_copse', undergrowth:'warrens', hollow:'enchanted_copse', weald:'old_growth', woods:'old_growth',
  marsh:'merchant_train', fen:'wisp_fen', slough:'wisp_fen', bog:'blight_mire',
  mire:'blight_mire', quagmire:'blight_mire', bayou:'great_cypress', morass:'great_cypress',
};

export function populate(address, pool, candidates, x, y) {
  const rng = createRng(seedFor(address.key));
  const mix = createRng(seedFor(address.key, 'sites'));
  const preferred = favorites[address.words[2].id];
  if (!pool.includes(preferred)) throw new Error('Missing geography preference for ' + address.key);
  const tickets = [...pool, preferred, preferred, preferred];
  const { count } = density(address.key);
  const distance = (a,b) => Math.abs(a.x-b.x) + Math.abs(a.y-b.y);
  const nearby = candidates.filter(c => [2,3].includes(distance(c,{x,y})));
  const sites = [];
  function place(tile) {
    tile.poiId = tickets[Math.floor(mix()*tickets.length)];
    tile.siteKey = address.key + '@' + tile.x + ',' + tile.y;
    sites.push(tile);
  }
  place(nearby[Math.floor(rng()*nearby.length)]);
  // Relax spacing only when needed to honor a crowded roll.
  for (let gap = 3; gap >= 1 && sites.length < count; gap--) {
    const remaining = candidates.slice();
    while (remaining.length && sites.length < count) {
      const [tile] = remaining.splice(Math.floor(rng()*remaining.length), 1);
      if (sites.every(site => distance(tile, site) >= gap)) place(tile);
    }
  }
}
