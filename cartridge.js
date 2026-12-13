// One adventure is portable. Its shelf position and write token belong to this browser.
import { VERSION } from './world.js';
import { parseAddress, defaults } from './addresses.js';
import { getFrameTitle, getActiveFrame, getPoi, CARDINALS, CITY_LOCATIONS, RUNE_DESTINATIONS } from './engine.js';

export const FORMAT = 1;
export const SLOT_COUNT = 3;

export function locationOf(save) {
  const frame = getActiveFrame(save.state);
  if (!frame) return 'Haven Avenue';
  return frame.kind === 'poi' ? getFrameTitle(frame) : save.state.address.name;
}

export function snapshot(state, rings) {
  // Menu frames are transient. Each immutable game state keeps the whole return path.
  const game = state.mode === 'rune_gate' ? { ...state, mode:'city' } : state;
  return { state:game, rings:{ ...rings }, time:Date.now() };
}

export function begin(name, current) {
  return { format:FORMAT, id:crypto.randomUUID(), name, current, manual:null, quick:null, autos:[] };
}

export function advance(book, current) {
  const before = book.current.state.stack.length;
  const after = current.state.stack.length;
  if (before === after) return { ...book, current };
  const event = !after ? 'Returned' : !before ? 'Crossed' : after > before ? 'Entered' : 'Withdrew';
  return { ...book, current, autos:[{ ...current, event }, ...book.autos.slice(0,2)] };
}

function check(condition) {
  if (!condition) throw new Error('Unreadable save');
}

function verify(save) {
  const { state, rings, time } = save;
  const { world, stack, mode, cityCursor, runeCursor } = state;
  check(Number.isFinite(time) && world.version === VERSION);
  check(Number.isInteger(cityCursor) && Number.isInteger(runeCursor) && CITY_LOCATIONS[cityCursor] && RUNE_DESTINATIONS[runeCursor]);
  check(Array.isArray(stack) && mode === (stack.length ? 'explore' : 'city'));
  for (const biome of Object.keys(defaults)) check(parseAddress(rings[biome])?.biome === biome);
  for (const [key, region] of Object.entries(world.regions)) {
    check(parseAddress(key) && region.version === VERSION && region.visits > 0 && world.charts[key]);
  }
  for (const [key, chart] of Object.entries(world.charts)) {
    check(world.regions[key.split('@')[0]] && Array.isArray(chart.visited) && chart.changes);
    const side = key.includes('@') ? 5 : 10;
    check(Array.isArray(chart.layout) && chart.layout.length > 0);
    for (const [x,y,poi,feature] of chart.layout) {
      check([x,y].every(n => Number.isInteger(n) && n >= 0 && n < side));
      check((!poi || getPoi(poi)) && [null,'return_gate','poi_exit','poi_deeper'].includes(feature));
    }
    check(chart.visited.every(cell => /^\d,\d$/.test(cell)));
  }
  if (stack.length) check(parseAddress(state.address.key) && stack[0].key === state.address.key);
  for (const [i, frame] of stack.entries()) {
    const { grid, x, y, key, width, height } = frame;
    const side = i ? 5 : 10;
    check(width === side && height === side && grid.length === side && grid.every(row =>
      row.length === side && row.every(tile => tile && (!tile.poiId || getPoi(tile.poiId)))));
    check(CARDINALS.includes(frame.facing) && grid[y]?.[x] && world.charts[key]?.visited.includes(x+','+y));
    check(frame.kind === (i ? 'poi' : 'overworld') && frame.visited.includes(x+','+y));
    if (i) {
      const parent = stack[i-1];
      const tile = parent.grid[parent.y][parent.x];
      check(frame.page === i && key === frame.siteKey+'/'+i && getPoi(frame.poiId));
      check(i === 1 ? tile.siteKey === frame.siteKey && tile.poiId === frame.poiId :
        tile.feature === 'poi_deeper' && parent.siteKey === frame.siteKey);
    }
  }
}

export function validate(book) {
  check(book.format === FORMAT && typeof book.id === 'string' && typeof book.name === 'string' && book.name.trim());
  check(Array.isArray(book.autos) && book.autos.length <= 3);
  verify(book.current);
  for (const save of [book.manual, book.quick, ...book.autos]) if (save !== null) verify(save);
  return book;
}

// IndexedDB commits the token and the full cartridge together. An interrupted write
// leaves the previous version intact. Stale tabs cannot replace a newer adventure.
export async function openShelf() {
  const db = await new Promise((resolve, reject) => {
    const req = indexedDB.open('neon-adventure', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('shelf');
    req.onblocked = req.onerror = () => reject(new Error('Storage unavailable'));
    req.onsuccess = () => resolve(req.result);
  });
  db.onversionchange = () => db.close();
  const rows = Array(SLOT_COUNT).fill(null);
  const tokens = [];
  await new Promise((resolve, reject) => {
    const tx = db.transaction('shelf');
    const store = tx.objectStore('shelf');
    rows.forEach((_, slot) => {
      const data = store.get(slot);
      const token = store.get('revision'+slot);
      token.onsuccess = () => {
        tokens[slot] = token.result;
        if (data.result === undefined && token.result === undefined) return;
        try {
          check(typeof token.result === 'string');
          rows[slot] = validate(data.result);
        } catch {
          rows[slot] = { locked:true };
        }
      };
    });
    tx.oncomplete = resolve;
    tx.onabort = reject;
  });
  function write(slot, book) {
    return new Promise((resolve, reject) => {
      const previous = tokens[slot];
      const next = crypto.randomUUID();
      const tx = db.transaction('shelf','readwrite');
      const store = tx.objectStore('shelf');
      let conflict = false;
      const req = store.get('revision'+slot);
      req.onsuccess = () => {
        if (previous !== req.result) {
          conflict = true;
          tx.abort();
          return;
        }
        store.put(book,slot);
        store.put(next,'revision'+slot);
      };
      tx.oncomplete = () => {
        tokens[slot] = next;
        rows[slot] = book;
        resolve();
      };
      tx.onabort = () => reject(new Error(conflict ? 'Another tab saved. Reload to continue.' : 'Save failed. Check device storage.'));
    });
  }
  return { rows, write };
}
