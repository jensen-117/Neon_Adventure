import { landscape, portrait, portraitTypes } from './landscape.js';
import { atmosphere } from './atmosphere.js';
import { siteName } from './journal.js';
import { VERSION, createRng, populate, seedFor } from './world.js';

/**
 * Neon Adventure — Headless Game Engine (v0.5)
 * Pure state machine: City Hub, Rune Gate dialing, 10x10 Master Biome expeditions,
 * 5x5 nesting-doll POI pages, and per-map fog-of-war discovery. Zero DOM access.
 */

export const OVERWORLD_SIZE = 10;
export const POI_SIZE = 5;
export const CARDINALS = ['N', 'E', 'S', 'W'];

export const DIRECTION_VECTORS = {
  N: { dx: 0, dy: -1, label: 'North' },
  E: { dx: 1, dy: 0, label: 'East' },
  S: { dx: 0, dy: 1, label: 'South' },
  W: { dx: -1, dy: 0, label: 'West' },
};

/**
 * Discrete Hub City destinations selectable from the main avenue.
 */
export const CITY_LOCATIONS = [
  {
    id: 'rune_gate',
    name: 'Rune Gate',
    subtitle: 'Dial a distant realm',
    available: true,
  },
  {
    id: 'guild_hall',
    name: 'Guild Hall',
    subtitle: 'Contracts and rumor',
    available: false,
    stubText: 'The carved oak doors of the Guild Hall remain barred until the bell tolls.',
  },
  {
    id: 'forge',
    name: 'The Forge',
    subtitle: 'Iron and whetstone',
    available: false,
    stubText: 'Warm hearth-glow leaks beneath the shutters, though the smith has stepped away.',
  },
  {
    id: 'alchemist',
    name: 'Alchemist',
    subtitle: 'Tinctures and glass',
    available: false,
    stubText: 'Shelves of amber glass rattle faintly behind the locked apothecary latch.',
  },
  {
    id: 'hearth_inn',
    name: 'Hearth Inn',
    subtitle: 'Rest and provisions',
    available: false,
    stubText: 'Lanterns sway beside the inn sign, awaiting weary travelers from the wilds.',
  },
];

/**
 * Points of Interest (shared & biome-specific).
 * kind: 'vignette' (single-cell encounter) | 'dungeon' (enterable 5x5 nesting pages).
 */
export const POIS = {
  wild_camp: {
    id: 'wild_camp',
    name: 'Wild Camp',
    kind: 'dungeon',
    pages: 1,
    depthStyle: 'sector',
    mapGlyph: '▲',
    framing: 'cinched',
    sceneId: 'wild_camp',
    enterText: 'Woodsmoke curls behind sharpened stakes. You come upon a',
    interiorIntro: 'You slip past the outer stakes into the camp clearing.',
    stepLines: [
      'Ash-crusted firepits smolder between patched canvas tents.',
      'Rough timber crates sit stacked beneath a weathered awning.',
      'Bootprints cross the packed dirt in hurried circles.',
      'A tin cup clinks softly against a tethered saddlebag.',
    ],
    lookText: 'Ragged tents crouch around a low firepit; shapes stir beyond the embers.',
  },
  warrens: {
    id: 'warrens',
    name: 'The Warrens',
    kind: 'dungeon',
    pages: 2,
    depthStyle: 'depth',
    mapGlyph: '◎',
    framing: 'cinched',
    sceneId: 'warrens',
    enterText: 'The earth slopes inward toward a dark hollow. You stand at the mouth of',
    interiorIntro: 'Cool, earthen air wraps around you as the daylight shrinks behind your heels.',
    stepLines: [
      'Packed clay walls narrow and widen in twisting burrows.',
      'Fine roots dangle from the low ceiling above damp soil.',
      'Dry pebbles scatter underfoot into the silent dark.',
      'Claw-scored alcoves branch away into shadowed earth.',
    ],
    lookText: 'Packed clay narrows into a dark tunnel maw, smelling of damp earth.',
  },
  merchant_train: {
    id: 'merchant_train',
    name: 'Merchant Train',
    kind: 'vignette',
    pages: 0,
    mapGlyph: '◈',
    framing: 'cinched',
    sceneId: 'merchant_train',
    enterText: 'Brass bells chime softly beneath a canvas awning. You meet a',
    lookText: 'A lantern-lit wagon rests along the trail, heavy crates lashed beneath its tarp.',
    visitText: 'The driver tips a weathered hat beside the warm lantern. Goods are still bound tight for now.',
  },
  old_growth: {
    id: 'old_growth',
    name: 'Old Growth',
    kind: 'dungeon',
    pages: 2,
    depthStyle: 'depth',
    mapGlyph: '♣',
    framing: 'cinched',
    sceneId: 'old_growth',
    enterText: 'Ancient trunks close in overhead, swallowing the sky. You enter the',
    interiorIntro: 'Moss-wrapped pillars rise like a cathedral around the tangled floor.',
    stepLines: [
      'Gnarled roots arch knee-high across the shadowed humus.',
      'High above, unseen wings rustle through dense pine needles.',
      'Thick silk strands catch a stray sliver of green daylight.',
      'Fallen trunks lie hollow beneath blankets of damp fern.',
    ],
    lookText: 'Colossal moss-wrapped pillars tower above tangled roots and web-strung boughs.',
  },
  enchanted_copse: {
    id: 'enchanted_copse',
    name: 'Enchanted Copse',
    kind: 'dungeon',
    pages: 2,
    depthStyle: 'depth',
    mapGlyph: '✦',
    framing: 'cinched',
    sceneId: 'enchanted_copse',
    enterText: 'Pale light drifts between silver-barked trees. You step into an',
    interiorIntro: 'A quiet chill settles as silver branches knit together overhead.',
    stepLines: [
      'Pale motes drift slowly past smooth birch trunks.',
      'Ferns lean gently even where no wind reaches.',
      'Your footsteps fall strangely hushed over silver moss.',
      'A faint chime hangs in the still glade, then fades.',
    ],
    lookText: 'Cold motes hover motionless over ferns that lean without a breeze.',
    eerieWord: 'motionless',
  },
  great_cypress: {
    id: 'great_cypress',
    name: 'Great Cypress',
    kind: 'dungeon',
    pages: 3,
    depthStyle: 'ascent',
    mapGlyph: '♠',
    framing: 'cinched',
    sceneId: 'great_cypress',
    enterText: 'A massive hollow trunk rises out of the black water before you:',
    interiorIntro: 'You step inside the ribbed timber core where carved ledges spiral upward.',
    stepLines: [
      'Damp bark curves overhead while pale mist curls through knots.',
      'Broad fungal shelves form natural walkways along the hollow wall.',
      'Water drips steadily down into the unseen roots below.',
      'Gnarled timber groans softly as the high canopy sways.',
    ],
    lookText: 'Roots arch like ribs around a cavernous core climbing upward into the mist.',
  },
  blight_mire: {
    id: 'blight_mire',
    name: 'Blight Mire',
    kind: 'dungeon',
    pages: 2,
    depthStyle: 'depth',
    mapGlyph: '≈',
    framing: 'cinched',
    sceneId: 'blight_mire',
    enterText: 'Acrid steam hisses from slick black pools. You skirt the edge of',
    interiorIntro: 'Narrow peat ridges thread between bubbling pitch basins.',
    stepLines: [
      'Thick pitch pops quietly along the sunken bank.',
      'Pale green haze coils low around blackened stumps.',
      'The crusted mire shifts slightly beneath every careful step.',
      'Sharp fumes sting the air before drifting away over dead reeds.',
    ],
    lookText: 'Thick pitch bubbles slowly, venting sharp green vapor across dead reeds.',
    eerieWord: 'acrid',
  },
  wisp_fen: {
    id: 'wisp_fen',
    name: 'Wisp Fen',
    kind: 'dungeon',
    pages: 3,
    depthStyle: 'depth',
    mapGlyph: '✧',
    framing: 'cinched',
    sceneId: 'wisp_fen',
    enterText: 'Cold swamp-lights bob above mirror-black water. You wade into',
    interiorIntro: 'Stepping stones vanish into dark water lit only by drifting pale flames.',
    stepLines: [
      'Mirror-black pools double every hovering lantern-wisp.',
      'Tall reeds whisper softly as cold light glides just out of reach.',
      'Ripples widen across the fen long after your foot settles.',
      'Two pale lights drift closer, pause, and slide into the mist.',
    ],
    lookText: 'Pale lanterns drift between the reeds, reflecting twice in the dark marsh.',
    eerieWord: 'drifting',
  },
};

/**
 * Master Biomes dialable from the Rune Gate.
 */
export const BIOMES = {
  plains: {
    id: 'plains',
    name: 'Sunlit Plains',
    runeColor: '#e8be52',
    theme: 'plains',
    framing: 'panoramic',
    sceneId: 'plains',
    poiPool: ['wild_camp', 'warrens', 'merchant_train'],
    arriveText: 'The wheel hums. A warm wind combs the Sunlit Plains. At your feet, the return rune glows between the grass stems.',
    stepLines: [
      'Tall spring grass parts around your boots under drifting clouds.',
      'Sunlight glides across rolling bands of golden meadow.',
      'A dry breeze bends wildflowers along the open rise.',
      'Broad grassland stretches evenly toward the pale horizon.',
    ],
    lookText: 'Wide sunlit grassland runs beneath clean cloud strips.',
  },
  forest: {
    id: 'forest',
    name: 'Deep Forest',
    runeColor: '#56c478',
    theme: 'forest',
    framing: 'panoramic',
    sceneId: 'forest',
    poiPool: ['old_growth', 'enchanted_copse', 'warrens', 'merchant_train'],
    arriveText: 'You step into the cool shade of the Deep Forest. A pine needle drifts down and lands on the glowing return rune.',
    stepLines: [
      'Layered boughs filter daylight into shifting green bands.',
      'Pine needles and dark loam muffle every footstep.',
      'Warm wood-brown trunks stand thick along the mossy rise.',
      'Leaves rustle high in the canopy as the timberline deepens.',
    ],
    lookText: 'Dense layers of timber and deep woodland green enclose the trail.',
  },
  swamp: {
    id: 'swamp',
    name: 'Peat Swamps',
    runeColor: '#63bfa8',
    theme: 'swamp',
    framing: 'panoramic',
    sceneId: 'swamp',
    poiPool: ['great_cypress', 'blight_mire', 'wisp_fen', 'merchant_train'],
    arriveText: 'Your boots sink into the soft earth of the Peat Swamps. A frog blinks at you from the rim of the return rune.',
    stepLines: [
      'Shallow dark water ripples around knobby cypress knees.',
      'Low mist drifts between moss-draped boughs and sunken logs.',
      'Sodden reeds lean over quiet pools of olive-brown peat.',
      'Distant marsh water glints pale beneath a clouded sky.',
    ],
    lookText: 'Gnarled silhouettes and mist-veiled marsh water stretch ahead.',
  },
};

export const RUNE_DESTINATIONS = Object.values(BIOMES);

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

export function tileKey(x, y) {
  return `${x},${y}`;
}

/**
 * Generates a fresh 10x10 Master Biome expedition grid with a Return Rune at center
 * and biome-appropriate POIs spaced comfortably across the terrain.
 */
export function generateOverworldFrame(address) {
  const key = address.key;
  const seed = seedFor(key);
  const rng = createRng(seedFor(key, 'flavor'));
  const biome = BIOMES[address.biome];
  const size = OVERWORLD_SIZE;
  const startX = Math.floor(size / 2);
  const startY = Math.floor(size / 2);

  const grid = [];
  const candidates = [];

  for (let y = 0; y < size; y++) {
    const row = [];
    for (let x = 0; x < size; x++) {
      const isGate = x === startX && y === startY;
      row.push({
        x,
        y,
        biomeId: biome.id,
        poiId: null,
        feature: isGate ? 'return_gate' : null,
        flavorIndex: Math.floor(rng() * 4),
      });
      if (!isGate) {
        candidates.push(row[x]);
      }
    }
    grid.push(row);
  }

  populate(address, biome.poiPool, candidates, startX, startY);

  return {
    key,
    kind: 'overworld',
    biomeId: biome.id,
    poiId: null,
    page: 1,
    totalPages: 1,
    width: size,
    height: size,
    grid,
    x: startX,
    y: startY,
    facing: 'N',
    visited: [tileKey(startX, startY)],
    seed,
    stepCount: 0,
  };
}

/**
 * Generates a fresh 5x5 nesting-doll POI interior page.
 * Entry/exit sits on the south edge; if deeper pages exist, a way onward spawns near the far side.
 */
export function generatePoiFrame(biomeId, poiId, siteKey, page = 1) {
  const key = siteKey + '/' + page;
  const seed = seedFor(key);
  const rng = createRng(seedFor(key, 'flavor'));
  const poi = POIS[poiId];
  const size = POI_SIZE;
  const entryX = Math.floor(size / 2);
  const entryY = size - 1;
  const totalPages = Math.max(1, poi?.pages ?? 1);

  const grid = [];
  const farCandidates = [];

  for (let y = 0; y < size; y++) {
    const row = [];
    for (let x = 0; x < size; x++) {
      const isExit = x === entryX && y === entryY;
      row.push({
        x,
        y,
        biomeId,
        poiId,
        feature: isExit ? 'poi_exit' : null,
        flavorIndex: Math.floor(rng() * 4),
      });
      if (!isExit && y <= 1) {
        farCandidates.push({ x, y });
      }
    }
    grid.push(row);
  }

  if (page < totalPages && farCandidates.length > 0) {
    const pick = farCandidates[Math.floor(createRng(seed)() * farCandidates.length)];
    grid[pick.y][pick.x].feature = 'poi_deeper';
  }

  return {
    key, siteKey,
    kind: 'poi',
    biomeId,
    poiId,
    page,
    totalPages,
    width: size,
    height: size,
    grid,
    x: entryX,
    y: entryY,
    facing: 'N',
    visited: [tileKey(entryX, entryY)],
    seed,
    stepCount: 0,
  };
}

export function createInitialState() {
  return {
    mode: 'city', // 'city' | 'rune_gate' | 'explore'
    world: { version: VERSION, sequence: 0, regions: {}, charts: {} },
    cityCursor: 0,
    runeCursor: 0,
    stack: [],
  };
}

export function getActiveFrame(state) {
  if (state.stack.length === 0) return null;
  return state.stack[state.stack.length - 1];
}

export function getBiome(biomeId) {
  return BIOMES[biomeId] ?? BIOMES.plains;
}

export function getPoi(poiId) {
  return poiId ? POIS[poiId] ?? null : null;
}

export function getTile(frame, x, y) {
  if (!frame || x < 0 || y < 0 || x >= frame.width || y >= frame.height) {
    return null;
  }
  return frame.grid[y][x];
}

export function getCurrentTile(state) {
  const frame = getActiveFrame(state);
  return frame ? getTile(frame, frame.x, frame.y) : null;
}

export function getFrameTitle(frame, world) {
  if (!frame) return 'Haven';
  if (frame.kind === 'overworld') {
    return getBiome(frame.biomeId).name;
  }
  const poi = getPoi(frame.poiId);
  if (!poi) return 'Interior';
  const name = siteName(world,frame.siteKey,poi);
  if (frame.totalPages <= 1) return name;
  const roman = ROMAN[frame.page - 1] ?? String(frame.page);
  const label = poi.depthStyle === 'ascent' ? 'Tier' : 'Depth';
  return `${name} · ${label} ${roman}`;
}

export function getViewportScene(state) {
  if (state.mode === 'city') {
    return {
      sceneId: 'city',
      framing: 'panoramic',
      title: 'Haven Avenue',
      theme: 'city',
      accentOverride: null,
    };
  }
  if (state.mode === 'rune_gate') {
    const selected = RUNE_DESTINATIONS[state.runeCursor] ?? RUNE_DESTINATIONS[0];
    return {
      sceneId: 'rune_gate',
      framing: 'panoramic',
      title: 'Rune Gate',
      theme: selected.theme,
      gateBiome: selected.id,
    };
  }

  const frame = getActiveFrame(state);
  const tile = getCurrentTile(state);
  const biome = getBiome(frame.biomeId);

  const inside=frame.kind==='poi';
  if (inside || tile?.poiId) {
    const site=inside ? frame : tile;
    const poi=getPoi(site.poiId);
    const art=portraitTypes.includes(poi.sceneId)
      ? portrait(state.address.key,poi.sceneId,site.siteKey,inside ? frame.page : 0)
      : {sceneId:poi.sceneId,framing:poi.framing,atmosphere:atmosphere(state.address.key)};
    return {
      ...art, theme:biome.theme,
      title:inside ? getFrameTitle(frame,state.world) : siteName(state.world,site.siteKey,poi,true)
    };
  }

  return {
    ...landscape(state.address.key,frame.x,frame.y),
    framing: biome.framing,
    title: biome.name,
    theme: biome.theme,
  };
}

/* ==========================================================================
   City & Rune Gate State Transitions
   ========================================================================== */

export function moveCityCursor(state, delta) {
  const len = CITY_LOCATIONS.length;
  const next = (state.cityCursor + delta + len) % len;
  return { ...state, cityCursor: next };
}

export function moveRuneCursor(state, delta) {
  const len = RUNE_DESTINATIONS.length;
  const next = (state.runeCursor + delta + len) % len;
  return { ...state, runeCursor: next };
}

export function openRuneGate(state) {
  return { ...state, mode: 'rune_gate' };
}

export function returnToCity(state) {
  return {
    ...state,
    mode: 'city',
    stack: [],
  };
}

// Charts outlive the navigation stack. Only the active frame owns a cursor.
// Store sparse player changes separately from generated tiles.
// A sequence marks arrivals, not elapsed time. Older charts have no reliable
// dates or counts for individual sites. Preserve that uncertainty on revisit.
function visit(previous, sequence, known) {
  return {
    first: known ? previous?.first ?? null : sequence,
    last: sequence,
    visits: known && previous?.visits == null ? null : (previous?.visits ?? 0) + 1,
  };
}

function remember(state, frame, entering = false, site = false) {
  const { world } = state;
  const previous = world.charts[frame.key];
  const layout = previous?.layout ?? frame.grid.flat()
    .filter(t => t.feature || (frame.kind === 'overworld' && t.poiId))
    .map(t => [t.x, t.y, t.poiId, t.feature]);
  const chart = { ...previous, visited: frame.visited, changes: frame.changes, layout };
  let sequence = world.sequence ?? 0;
  if (entering) {
    sequence++;
    if (frame.kind === 'poi') chart.history = visit(previous?.history,sequence,Boolean(previous));
  } else if (site) {
    const at = tileKey(frame.x,frame.y);
    const history = visit(previous.sites?.[at], ++sequence, previous.visited.includes(at));
    chart.sites = { ...previous.sites, [at]: history };
  }
  return { ...state, world: { ...world, sequence, charts: { ...world.charts, [frame.key]: chart } } };
}

function arrive(state, base) {
  const chart = state.world.charts[base.key];
  // Freeze discovered regions and floors without saving every empty cell.
  // Only edit the freshly generated grid, never an earlier snapshot.
  if (chart) {
    for (const tile of base.grid.flat()) {
      tile.feature = null;
      tile.poiId = base.poiId;
      delete tile.siteKey;
    }
    for (const [x,y,poiId,feature] of chart.layout) {
      const tile = base.grid[y][x];
      Object.assign(tile,{ poiId, feature });
      if (base.kind === 'overworld' && poiId) tile.siteKey = base.key+'@'+tileKey(x,y);
    }
  }
  const frame = { ...base, changes: chart?.changes ?? {}, visited: chart?.visited ?? base.visited };
  const next = remember(state, frame, true);
  return { frame, state: { ...next, stack: [...state.stack, frame] } };
}

export function deployToBiome(state, address) {
  const { world } = state;
  const previous = world.regions[address.key];
  const region = { ...previous, version: VERSION, ...visit(previous,(world.sequence ?? 0)+1,Boolean(previous)) };
  const regions = { ...world.regions, [address.key]: region };
  const start = { ...state, mode: 'explore', address, stack: [], world: { ...world, regions } };
  return { ...arrive(start, generateOverworldFrame(address)), biome: getBiome(address.biome) };
}

export function recordChange(state, objectId, value) {
  const frame = getActiveFrame(state);
  if (!frame) return state;
  return updateTopFrame(state, { ...frame, changes: { ...frame.changes, [objectId]: value } });
}

/* ==========================================================================
   Grid Traversal, Nesting POIs & Fog of War
   ========================================================================== */

function updateTopFrame(state, nextFrame) {
  const nextStack = state.stack.slice(0, -1);
  nextStack.push(nextFrame);
  const before = getActiveFrame(state);
  const next = { ...state, stack: nextStack };
  const site = nextFrame.kind === 'overworld' && before.stepCount !== nextFrame.stepCount &&
    Boolean(nextFrame.grid[nextFrame.y][nextFrame.x].poiId);
  return !site && before.visited === nextFrame.visited && before.changes === nextFrame.changes
    ? next : remember(next, nextFrame, false, site);
}

function withVisited(visited, x, y) {
  const key = tileKey(x, y);
  return visited.includes(key) ? visited : [...visited, key];
}

export function moveForward(state) {
  const frame = getActiveFrame(state);
  if (!frame) return { state, moved: false, blocked: true };

  const vec = DIRECTION_VECTORS[frame.facing];
  const nextX = frame.x + vec.dx;
  const nextY = frame.y + vec.dy;
  const currentTile = getTile(frame, frame.x, frame.y);
  const targetTile = getTile(frame, nextX, nextY);

  if (!targetTile) {
    return {
      state,
      moved: false,
      blocked: true,
      poiEntered: null,
      poiLeft: null,
      featureHit: null,
      tile: currentTile,
      directionLabel: vec.label,
    };
  }

  const nextFrame = {
    ...frame,
    x: nextX,
    y: nextY,
    stepCount: frame.stepCount + 1,
    visited: withVisited(frame.visited, nextX, nextY),
  };

  const nextState = updateTopFrame(state, nextFrame);
  const isOverworld = frame.kind === 'overworld';

  return {
    state: nextState,
    moved: true,
    blocked: false,
    previousSite: currentTile.siteKey,
    poiEntered: isOverworld && targetTile.poiId ? getPoi(targetTile.poiId) : null,
    poiLeft:
      isOverworld && currentTile.poiId && !targetTile.poiId
        ? getPoi(currentTile.poiId)
        : null,
    featureHit: targetTile.feature,
    tile: targetTile,
    directionLabel: vec.label,
  };
}

function rotateFacing(state, stepDelta, deltaDeg) {
  const frame = getActiveFrame(state);
  if (!frame) return { state, facing: 'N', deltaDeg: 0 };

  const idx = CARDINALS.indexOf(frame.facing);
  const nextFacing = CARDINALS[(idx + stepDelta + CARDINALS.length) % CARDINALS.length];
  const nextFrame = { ...frame, facing: nextFacing };

  return {
    state: updateTopFrame(state, nextFrame),
    previousFacing: frame.facing,
    facing: nextFacing,
    directionLabel: DIRECTION_VECTORS[nextFacing].label,
    deltaDeg,
  };
}

export function turnLeft(state) {
  return rotateFacing(state, -1, -90);
}

export function turnRight(state) {
  return rotateFacing(state, 1, 90);
}

export function turn180(state) {
  return rotateFacing(state, 2, 180);
}

/**
 * Steps inside a dungeon POI from the overworld, or deeper into the next page.
 */
export function enterPoiOrDeeper(state) {
  const frame = getActiveFrame(state);
  const tile = getCurrentTile(state);
  if (!frame || !tile) return null;

  if (frame.kind === 'overworld' && tile.poiId) {
    const poi = getPoi(tile.poiId);
    if (poi && poi.kind === 'dungeon') {
      const poiFrame = generatePoiFrame(frame.biomeId, poi.id, tile.siteKey);
      return {
        kind: 'enter_poi',
        poi,
        ...arrive(state, poiFrame),
      };
    }
    if (poi && poi.kind === 'vignette') {
      return {
        kind: 'visit_vignette',
        poi,
        state,
      };
    }
  }

  if (frame.kind === 'poi' && tile.feature === 'poi_deeper') {
    const poi = getPoi(frame.poiId);
    const nextPage = frame.page + 1;
    const deeperFrame = generatePoiFrame(frame.biomeId, poi.id, frame.siteKey, nextPage);
    return {
      kind: 'go_deeper',
      poi,
      ...arrive(state, deeperFrame),
    };
  }

  if (frame.kind === 'poi' && tile.feature === 'poi_exit') {
    return retreatLayer(state);
  }

  if (frame.kind === 'overworld' && tile.feature === 'return_gate') {
    return {
      kind: 'return_city',
      state: returnToCity(state),
    };
  }

  return null;
}

/**
 * Retreats one layer up the instance stack (POI page -> previous page -> Overworld -> City).
 */
export function retreatLayer(state) {
  if (state.stack.length === 0) {
    return { kind: 'already_city', state };
  }
  const popped = state.stack[state.stack.length - 1];
  const remaining = state.stack.slice(0, -1);

  if (remaining.length === 0) {
    return {
      kind: 'return_city',
      fromFrame: popped,
      state: { ...state, mode: 'city', stack: [] },
    };
  }

  return {
    kind: 'retreat_poi',
    fromFrame: popped,
    toFrame: remaining[remaining.length - 1],
    state: { ...state, stack: remaining },
  };
}

/**
 * Context-sensitive scouting when ACT is pressed on open ground.
 */
export function inspectSurroundings(state) {
  const frame = getActiveFrame(state);
  const currentTile = getCurrentTile(state);
  if (!frame || !currentTile) return null;

  const vec = DIRECTION_VECTORS[frame.facing];
  const aheadTile = getTile(frame, frame.x + vec.dx, frame.y + vec.dy);
  const biome = getBiome(frame.biomeId);
  const poi = frame.kind === 'poi' ? getPoi(frame.poiId) : getPoi(currentTile.poiId);
  const hereLabel = frame.kind === 'overworld' && poi
    ? siteName(state.world,currentTile.siteKey,poi,true) : getFrameTitle(frame,state.world);
  const baseDesc = poi ? poi.lookText : biome.lookText;

  if (!aheadTile) {
    return {
      hereLabel,
      aheadStatus: 'wall',
      summary: `${baseDesc} Directly ${vec.label.toLowerCase()}, the outer boundary seals the way.`,
    };
  }

  if (frame.kind === 'overworld' && aheadTile.poiId) {
    const aheadPoi = getPoi(aheadTile.poiId);
    return {
      hereLabel,
      aheadStatus: 'poi',
      summary: `${baseDesc} Just ${vec.label.toLowerCase()}, you catch sight of ${siteName(state.world,aheadTile.siteKey,aheadPoi,true)}.`,
    };
  }

  if (aheadTile.feature === 'return_gate') {
    return {
      hereLabel,
      aheadStatus: 'poi',
      summary: `${baseDesc} Just ${vec.label.toLowerCase()}, the return rune hums gently.`,
    };
  }

  if (aheadTile.feature === 'poi_deeper') {
    const verb = poi?.depthStyle === 'ascent' ? 'climbs higher' : 'leads deeper';
    return {
      hereLabel,
      aheadStatus: 'poi',
      summary: `${baseDesc} Just ${vec.label.toLowerCase()}, a passage ${verb}.`,
    };
  }

  if (aheadTile.feature === 'poi_exit') {
    return {
      hereLabel,
      aheadStatus: 'poi',
      summary: `${baseDesc} Just ${vec.label.toLowerCase()}, the way back lies open.`,
    };
  }

  return {
    hereLabel,
    aheadStatus: 'open',
    summary: `${baseDesc} Clear ground stretches ${vec.label.toLowerCase()}.`,
  };
}
