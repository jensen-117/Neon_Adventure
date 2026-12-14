import { peculiarity, setting } from './peculiarities.js';
import { visualIds } from './phenomena.js';
import { observation } from './observation.js';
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
      'Smoke follows you between the tents.',
      'A guy rope hums in the wind.',
      'You step over a tent peg.',
      'A tin cup knocks against a saddlebag.',
      'Your heel scuffs the packed earth.',
      'Woodsmoke catches in your throat.',
      'The canvas gives a little snap.',
      'A curl of ash drifts past.',
      'Someone has swept here.',
      'A boot print cuts across a paw print.',
      'Light slips through the stitching.',
      'Warmth brushes one cheek.',
    ],
    lookText: 'Smoke curls between patched tents inside a ring of stakes.',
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
    interiorIntro: 'You duck inside. The daylight dwindles to a sliver at your heels.',
    stepLines: [
      'The walls draw in. You turn sideways.',
      'A pinch of grit slips down your neck.',
      'Dry pebbles scatter underfoot.',
      'The clay feels cool against your palm.',
      'You lower your head a little.',
      'The soil here is soft and dark.',
      'Your heel leaves a clean edge in the clay.',
      'A draught finds your ankles.',
      'An elbow brushes the wall.',
      'Your steps come back to you, muffled.',
      'A little dust sifts down.',
      'A stone ticks against another in the dark.',
    ],
    lookText: 'A dark burrow opens beneath a fringe of roots.',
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
    visitText: 'The driver tips a battered hat. Every last crate is lashed down for the road.',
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
    enterText: 'Beyond a tangle of roots, the trees blot out the sky. You stand before the',
    interiorIntro: 'Moss-wrapped pillars rise like a cathedral around the tangled floor.',
    stepLines: [
      'You lift a foot over a knobbly root.',
      'High above, wings rustle.',
      'Wet moss gives underfoot.',
      'The bark is furrowed a finger deep.',
      'You pass through a long bar of shade.',
      'A root rises like a bent knee.',
      'Cool air slips down the back of your neck.',
      'Something small scurries in the leaves.',
      'The ground smells of old rain.',
      'A seed turns slowly as it falls.',
      'You skirt a buttress of dark wood.',
      'A patch of sunlight warms your hand.',
    ],
    lookText: 'Great mossy trunks rise from a tangle of roots.',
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
    enterText: 'Silver birches crowd the edge of an',
    interiorIntro: 'A quiet chill settles as silver branches knit together overhead.',
    stepLines: [
      'A strip of silver bark curls away.',
      'Ferns stir in the still air.',
      'Silver moss swallows your footfalls.',
      'A faint chime hangs in the air.',
      'Your breath comes out in a little cloud.',
      'Smooth bark chills your fingertips.',
      'A bead of dew glints violet.',
      'The moss glows briefly under your heel.',
      'A frond grazes your wrist.',
      'Two birches share a single root.',
      'Light runs along a vein in a leaf.',
      'The air tastes of mint.',
    ],
    lookText: 'Little lights drift among the silver birches.',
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
    interiorIntro: 'You step between two great roots. Water laps at the foot of a winding ledge.',
    stepLines: [
      'You steady yourself against the bark.',
      'A curl of wood flakes off under your hand.',
      'A low groan runs through the trunk.',
      'The grain twists underfoot.',
      'A breath of damp air touches your face.',
      'You pass a knot as wide as a wagon wheel.',
      'The wood is warm in the cracks.',
      'Your steps sound hollow here.',
      'A fine dust clings to your fingers.',
      'A thread of sap stretches and snaps.',
      'The trunk sways a little.',
      'A drop strikes your shoulder.',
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
    enterText: 'Steam hisses from black pools at the edge of',
    interiorIntro: 'Narrow peat ridges thread between bubbling pitch basins.',
    stepLines: [
      'Pitch pops close by.',
      'A bitter tang catches in your throat.',
      'The crust shifts beneath your weight.',
      'You pick your way past a glossy patch.',
      'Heat gathers around your ankles.',
      'The air stings your eyes.',
      'A slow hiss dies away.',
      'Black grit crunches underfoot.',
      'You taste sulfur.',
      'A bubble swells and folds in on itself.',
      'The ground gives a little sigh.',
      'A wisp of steam curls past your ear.',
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
    enterText: 'Lights bob above the water at the edge of',
    interiorIntro: 'Stepping stones vanish into dark water lit only by drifting pale flames.',
    stepLines: [
      'Cold light glides over your fingers.',
      'A little wave nudges your ankle.',
      'The water feels like melted snow.',
      'A pale glow slips across the water.',
      'You stir up a little silver silt.',
      'The air smells faintly of rain.',
      'A single ripple widens around you.',
      'Your breath mists in the light.',
      'A faint hum tickles your teeth.',
      'Water beads on your shins.',
      'The glow deepens to blue.',
      'You feel for firm footing with one toe.',
    ],
    lookText: 'Three lights beneath a willow paint long streaks on the water.',
    eerieWord: 'cold',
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
    return world?.journal?.[frame.key]?.nickname ?? getBiome(frame.biomeId).name;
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

  const story=peculiarity(state.address);
  const visual=visualIds.has(story?.id) ? {phenomenon:story.id} : {};
  const inside=frame.kind==='poi';
  if (inside || tile?.poiId) {
    const site=inside ? frame : tile;
    const poi=getPoi(site.poiId);
    const art=portraitTypes.includes(poi.sceneId)
      ? portrait(state.address.key,poi.sceneId,site.siteKey,inside ? frame.page : 0)
      : {sceneId:poi.sceneId,framing:poi.framing,atmosphere:atmosphere(state.address.key)};
    return {
      ...art, theme:biome.theme,
      ...(inside && visual.phenomenon && setting(story,frame) ? visual : {}),
      title:inside ? getFrameTitle(frame,state.world) : siteName(state.world,site.siteKey,poi,true)
    };
  }

  // Only the live wilderness knows its assignment. The iris and unforced
  // Workshop scenery use landscape() alone to avoid previewing a discovery.
  return {
    ...landscape(state.address.key,frame.x,frame.y),
    ...visual,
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

// LOOK and open-ground ACT share a read-only, one-cell sight line.
export function inspectSurroundings(state,index=0) {
  const frame=getActiveFrame(state);
  if(!frame || state.mode!=='explore') return null;
  const vec=DIRECTION_VECTORS[frame.facing];
  const direction=vec.label.toLowerCase();
  const ahead=getTile(frame,frame.x+vec.dx,frame.y+vec.dy);
  const scene=getViewportScene(state);
  const hereLabel=frame.kind==='overworld' && getCurrentTile(state).poiId
    ? scene.title : getFrameTitle(frame,state.world);
  const detail=observation(state.address,scene,frame.facing,index);
  function reply(aheadStatus,cue) {
    return {hereLabel,aheadStatus,detail,cue,summary:detail+' '+cue};
  }
  if(!ahead) return reply('wall',`The boundary blocks travel ${direction}.`);
  if(frame.kind==='overworld' && ahead.poiId) {
    const name=siteName(state.world,ahead.siteKey,getPoi(ahead.poiId),true);
    return reply('poi',`Just ${direction}, you catch sight of ${name}.`);
  }
  if(ahead.feature==='return_gate') return reply('poi',`Just ${direction}, the return rune hums gently.`);
  if(ahead.feature==='poi_deeper') {
    const verb=getPoi(frame.poiId).depthStyle==='ascent' ? 'climbs higher' : 'leads deeper';
    return reply('poi',`Just ${direction}, a passage ${verb}.`);
  }
  if(ahead.feature==='poi_exit') return reply('poi',`Just ${direction}, the way back lies open.`);
  return reply('open',`Clear ground stretches ${direction}.`);
}
