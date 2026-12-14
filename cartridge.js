import {isMarsh,validMarsh} from './marsh-sites.js';
import {isGrove,validForest} from './forest-sites.js';
import {validCamp} from './camp.js';
import {validBurrow} from './warrens.js';
import {isTree,stairRow,submerged} from './cypress.js';
import { solid } from './passages.js';
import { readFinding } from './field-records.js';
import { validJournal } from './journal.js';
// One adventure is portable. Its shelf position and write token belong to this browser.
import { VERSION } from './world.js';
import { parseAddress, defaults } from './addresses.js';
import { interact, deployToBiome, enterPoiOrDeeper, getBiome, getFrameTitle, getActiveFrame, getPoi, CARDINALS, CITY_LOCATIONS, RUNE_DESTINATIONS } from './engine.js';

// v1 charts without an interior version are the original open squares.
// Reading an old cartridge is lossless. New progress uses the new format.
export const FORMAT = 6;
export const supported = format => format===1 || format===2 || format===3 || format===4 || format===5 || format===FORMAT;
export const SLOT_COUNT = 3;

export function locationOf(save) {
  const frame = getActiveFrame(save.state);
  if (!frame) return 'Haven Avenue';
  return frame.kind === 'poi' ? getFrameTitle(frame,save.state.world) : save.state.address.name;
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
  if (before === after) return { ...book, format:FORMAT, current };
  const event = !after ? 'Returned' : !before ? 'Crossed' : after > before ? 'Entered' : 'Withdrew';
  return { ...book, format:FORMAT, current, autos:[{ ...current, event }, ...book.autos.slice(0,2)] };
}

function check(condition) {
  if (!condition) throw new Error('Unreadable save');
}

const record = obj => obj && typeof obj === 'object' && !Array.isArray(obj);
const validIndex = (n,size) => Number.isInteger(n) && n >= 0 && n < size;

function verifyHistory(entry, sequence) {
  check(record(entry) && Number.isSafeInteger(entry.last) && entry.last > 0 && entry.last <= sequence);
  check(entry.first === null || (Number.isSafeInteger(entry.first) && entry.first > 0 && entry.first <= entry.last));
  check(entry.visits === null || (Number.isSafeInteger(entry.visits) && entry.visits > 0));
}

function verifyChart(key, chart, world, format) {
  check(record(chart));
  const [region, site, extra] = key.split('@');
  check(extra === undefined && Object.hasOwn(world.regions,region));
  const inside = site !== undefined;
  check(chart.layoutVersion===undefined || (inside && [2,3,4,5,6].includes(chart.layoutVersion) && chart.layoutVersion<=format));
  const size = inside ? 5 : 10;
  const entry = inside ? '2,4' : '5,5';
  const pool = getBiome(region.split('/')[0]).poiPool;
  let type, onward = false;
  if (inside) {
    check(/^\d,\d\/[1-9]$/.test(site));
    const [at, tier] = site.split('/');
    const parent = world.charts[region];
    check(parent.visited.includes(at));
    type = parent.layout.find(([x,y]) => x+','+y === at)?.[2];
    check(pool.includes(type) && Number(tier) <= getPoi(type).pages);
    if (tier > 1) check(world.charts[region+'@'+at+'/'+(tier-1)]);
    check(chart.layoutVersion===world.charts[region+'@'+at+'/1'].layoutVersion);
    onward = tier < getPoi(type).pages;
  }
  const { visited, layout, changes } = chart;
  check(record(changes) && Array.isArray(visited) && visited.includes(entry));
  check(visited.length <= size*size && new Set(visited).size === visited.length);
  check(visited.every(c => typeof c === 'string' && /^\d,\d$/.test(c) && c[0] < size && c[2] < size));
  const identity={key,poiId:type,layoutVersion:chart.layoutVersion,changes};
  if(chart.layoutVersion===6) check(validMarsh(identity,visited,world));
  if(chart.layoutVersion===5) check(validForest(identity,visited,world));
  if(chart.layoutVersion===4) {
    check(type==='wild_camp'||type==='warrens');
    check(type==='wild_camp'?validCamp(identity,visited):validBurrow(identity,visited,layout));
  }
  if(chart.layoutVersion===3) {
    check(isTree(identity));
    const page=Number(key.at(-1));
    const allowed=[[],['drained','rescued'],['ladder'],[]][page];
    check(Object.keys(changes).every(k=>allowed.includes(k) && typeof changes[k]==='boolean'));
    if('drained' in changes) check(visited.includes('2,2'));
    if('rescued' in changes) check(changes.rescued && visited.includes('1,2'));
    if('ladder' in changes) check(changes.ladder && visited.includes('0,2'));
    if(page>1) check(world.charts[key.slice(0,-1)+(page-1)].visited.includes('2,'+(page-2)));
  }
  if(inside) for(const cell of visited) check(!solid(identity,...cell.split(',').map(Number)));
  check(Array.isArray(layout) && layout.length <= size*size);
  if (inside) check(layout.length === (onward ? 2 : 1));
  const used = new Set();
  for (const point of layout) {
    check(Array.isArray(point) && point.length === 4);
    const [x,y,poi,feature] = point;
    const cell = x+','+y;
    check(validIndex(x,size) && validIndex(y,size) && !used.has(cell));
    used.add(cell);
    if((isMarsh(identity)||isGrove(identity))&&feature==='poi_deeper') check(x===2 && y===0);
    if(isTree(identity) && feature==='poi_deeper') check(x===2 && y===stairRow(identity));
    if (inside) check(!solid(identity,x,y) && poi === type && feature === (cell === entry ? 'poi_exit' : 'poi_deeper'));
    else if (cell === entry) check(poi === null && feature === 'return_gate');
    else check(pool.includes(poi) && feature === null);
  }
  check(used.has(entry));
  if (chart.history !== undefined) {
    check(inside);
    verifyHistory(chart.history,world.sequence);
  }
  if (chart.sites !== undefined) {
    check(!inside && record(chart.sites));
    for (const [at, history] of Object.entries(chart.sites)) {
      check(used.has(at) && at !== entry && visited.includes(at));
      verifyHistory(history,world.sequence);
    }
  }
}

function verify(save,format) {
  const { state, rings, time } = save;
  const { world, stack, mode, cityCursor, runeCursor } = state;
  check(Number.isSafeInteger(time) && time >= 0 && time <= 8640000000000000 && world.version === VERSION);
  check(validIndex(cityCursor,CITY_LOCATIONS.length) && validIndex(runeCursor,RUNE_DESTINATIONS.length));
  check(Array.isArray(stack) && mode === (stack.length ? 'explore' : 'city'));
  check(record(rings) && record(world.regions) && record(world.charts));
  for (const biome of Object.keys(defaults)) check(parseAddress(rings[biome])?.biome === biome);
  if (world.sequence !== undefined) check(Number.isSafeInteger(world.sequence) && world.sequence >= 0);
  for (const [key, region] of Object.entries(world.regions)) {
    if (region.last !== undefined) verifyHistory(region,world.sequence);
    check(parseAddress(key) && region.version === VERSION && Number.isSafeInteger(region.visits) &&
      region.visits > 0 && world.charts[key]);
  }
  for (const [key, chart] of Object.entries(world.charts)) verifyChart(key,chart,world,format);
  for(const [key,region] of Object.entries(world.regions)) {
    if(region.finding!==undefined) check(readFinding(world,key));
  }
  check(validJournal(world));
  if (!stack.length) return;
  const address = parseAddress(state.address.key);
  check(address && state.address.name === address.name && address.biome === state.address.biome);
  // Rebuild only the active path from the saved layouts. No gameplay writes.
  let trail = deployToBiome(state,address).state;
  for (const [i, frame] of stack.entries()) {
    if (i) {
      const parent=getActiveFrame(trail);
      const shortcut=isTree(parent)&&parent.page===1&&parent.x===2&&parent.y===4;
      trail=shortcut?interact(trail,'up').state:enterPoiOrDeeper(trail)?.state;
    }
    check(trail?.stack.length === i+1);
    const expected = getActiveFrame(trail);
    for (const k of ['kind','layoutVersion','biomeId','key','siteKey','poiId','width','height','page','totalPages'])
      check(frame[k] === expected[k]);
    const { x,y,width,height,grid } = frame;
    check(!submerged(expected,x,y));
    check(validIndex(x,width) && validIndex(y,height) && CARDINALS.includes(frame.facing));
    check(Number.isSafeInteger(frame.stepCount) && frame.stepCount >= 0);
    check(Array.isArray(frame.visited) && expected.visited.includes(x+','+y));
    check(JSON.stringify(frame.visited) === JSON.stringify(expected.visited));
    check(JSON.stringify(frame.changes) === JSON.stringify(expected.changes));
    check(Array.isArray(grid) && grid.length === height && grid.every((row,b) =>
      Array.isArray(row) && row.length === width && row.every((tile,a) => {
        const target = expected.grid[b][a];
        return record(tile) && validIndex(tile.flavorIndex,4) &&
          ['x','y','biomeId','poiId','siteKey','feature'].every(k => tile[k] === target[k]);
      })));
    trail.stack[i] = { ...expected, x, y };
  }
}

export function validate(book) {
  check(supported(book.format) && typeof book.id === 'string' && book.id.length > 0 && !book.locked);
  check(typeof book.name === 'string' && book.name.trim() && book.name.length <= 20);
  check(Array.isArray(book.autos) && book.autos.length <= 3);
  verify(book.current,book.format);
  for (const save of [book.manual, book.quick]) if (save !== null) verify(save,book.format);
  for (const save of book.autos) {
    check(['Returned','Crossed','Entered','Withdrew'].includes(save.event));
    verify(save,book.format);
  }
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
  const backups = Array(SLOT_COUNT).fill(null);
  await new Promise((resolve, reject) => {
    const tx = db.transaction('shelf');
    const store = tx.objectStore('shelf');
    rows.forEach((_, slot) => {
      const backup = store.get('backup'+slot);
      backup.onsuccess = () => {
        if (!backup.result) return;
        try { backups[slot] = validate(backup.result); }
        catch { backups[slot] = { locked:true }; }
      };
      const data = store.get(slot);
      const token = store.get('revision'+slot);
      token.onsuccess = () => {
        tokens[slot] = token.result;
        if (data.result === undefined && token.result === undefined) return;
        try {
          check(typeof token.result === 'string');
          rows[slot] = data.result === null ? null : validate(data.result);
        } catch {
          rows[slot] = { locked:true };
        }
      };
    });
    tx.oncomplete = resolve;
    tx.onabort = reject;
  });
  function write(slot, book, exchange = false) {
    return new Promise((resolve, reject) => {
      const old = rows[slot];
      if (!validIndex(slot,SLOT_COUNT) || old?.locked || (exchange && old && backups[slot]?.locked)) {
        reject(new Error('Protected save. This slot cannot be replaced.'));
        return;
      }
      const preserve = exchange && Boolean(old);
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
        if (preserve) store.put(old,'backup'+slot);
        store.put(book,slot);
        store.put(next,'revision'+slot);
      };
      tx.oncomplete = () => {
        tokens[slot] = next;
        if (preserve) backups[slot] = old;
        rows[slot] = book;
        resolve();
      };
      tx.onabort = () => reject(new Error(conflict ? 'Another tab saved. Reload to continue.' : 'Save failed. Check device storage.'));
    });
  }
  return { rows, backups, write };
}
