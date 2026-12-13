/**
 * Neon Adventure — Headless Game Engine (v0.2)
 * Pure world state, Master Biome & POI registry, and traversal logic.
 * Zero DOM access.
 */

export const GRID_SIZE = 5;
export const CARDINALS = ['N', 'E', 'S', 'W'];

export const DIRECTION_VECTORS = {
  N: { dx: 0, dy: -1, label: 'North' },
  E: { dx: 1, dy: 0, label: 'East' },
  S: { dx: 0, dy: 1, label: 'South' },
  W: { dx: -1, dy: 0, label: 'West' },
};

/**
 * Shared & biome-specific Points of Interest.
 * Every POI uses 'cinched' viewport framing (receding interior or canned vignette).
 */
export const POIS = {
  wild_camp: {
    id: 'wild_camp',
    name: 'Wild Camp',
    kind: 'dungeon',
    framing: 'cinched',
    sceneId: 'wild_camp',
    enterText: 'Smoke curls behind sharpened stakes. You come upon a',
    lookText: 'Ragged tents crouch around a low firepit; shapes shift beyond the embers.',
  },
  warrens: {
    id: 'warrens',
    name: 'The Warrens',
    kind: 'dungeon',
    framing: 'cinched',
    sceneId: 'warrens',
    enterText: 'The earth slopes inward toward a dark hollow. You stand at the mouth of',
    lookText: 'Packed clay narrows into a pitch-black tunnel maw, smelling of damp earth.',
  },
  merchant_train: {
    id: 'merchant_train',
    name: 'Merchant Train',
    kind: 'vignette',
    framing: 'cinched',
    sceneId: 'merchant_train',
    enterText: 'Brass bells chime softly beneath a canvas awning. You meet a',
    lookText: 'A lantern-lit wagon rests along the trail, heavy crates lashed beneath its tarp.',
  },
  old_growth: {
    id: 'old_growth',
    name: 'Old Growth',
    kind: 'dungeon',
    framing: 'cinched',
    sceneId: 'old_growth',
    enterText: 'Ancient trunks close in overhead, swallowing the sky. You enter the',
    lookText: 'Colossal moss-wrapped pillars tower above tangled roots and web-strung boughs.',
  },
  enchanted_copse: {
    id: 'enchanted_copse',
    name: 'Enchanted Copse',
    kind: 'dungeon',
    framing: 'cinched',
    sceneId: 'enchanted_copse',
    enterText: 'Pale light drifts between silver-barked trees. You step into an',
    lookText: 'Cold motes hover motionless over ferns that lean without a breeze.',
    eerieWord: 'motionless',
  },
  great_cypress: {
    id: 'great_cypress',
    name: 'Great Cypress',
    kind: 'dungeon',
    framing: 'cinched',
    sceneId: 'great_cypress',
    enterText: 'A massive hollow trunk rises out of the black water before you:',
    lookText: 'Roots arch like ribs around a cavernous core climbing upward into the mist.',
  },
  blight_mire: {
    id: 'blight_mire',
    name: 'Blight Mire',
    kind: 'dungeon',
    framing: 'cinched',
    sceneId: 'blight_mire',
    enterText: 'Acrid steam hisses from slick black pools. You skirt the edge of',
    lookText: 'Thick pitch bubbles slowly, venting sharp green vapor across dead reeds.',
    eerieWord: 'acrid',
  },
  wisp_fen: {
    id: 'wisp_fen',
    name: 'Wisp Fen',
    kind: 'dungeon',
    framing: 'cinched',
    sceneId: 'wisp_fen',
    enterText: 'Cold swamp-lights bob above mirror-black water. You wade into',
    lookText: 'Pale lanterns drift between the reeds, reflecting twice in the dark marsh.',
    eerieWord: 'drifting',
  },
};

/**
 * Master Biomes — outdoor panoramic overworld regions.
 * Extensible registry ready for future 10x10 single-biome expeditions & Holy Ground, etc.
 */
export const BIOMES = {
  plains: {
    id: 'plains',
    name: 'Sunlit Plains',
    theme: 'plains',
    framing: 'panoramic',
    sceneId: 'plains',
    poiPool: ['wild_camp', 'warrens', 'merchant_train'],
    enterText: 'Wide sky opens overhead as warm wind sweeps across the',
    stepLines: [
      'Tall spring grass parts around your boots under drifting clouds.',
      'Sunlight glides across rolling bands of yellow meadow.',
      'A dry breeze bends the wildflowers along the open rise.',
      'Open grassland stretches evenly toward the pale blue horizon.',
    ],
    lookText: 'Broad sunlit grassland runs beneath clean cloud strips.',
  },
  forest: {
    id: 'forest',
    name: 'Deep Forest',
    theme: 'forest',
    framing: 'panoramic',
    sceneId: 'forest',
    poiPool: ['old_growth', 'enchanted_copse', 'warrens', 'merchant_train'],
    enterText: 'Cool shade falls across the trail as you pass into the',
    stepLines: [
      'Layered boughs filter the daylight into shifting green bands.',
      'Pine needles and dark loam muffle every footstep.',
      'Nutty wood-brown trunks stand thick along the mossy rise.',
      'Leaves rustle high in the canopy as the timberline deepens.',
    ],
    lookText: 'Dense layers of timber and deep forest green enclose the path.',
  },
  swamp: {
    id: 'swamp',
    name: 'Peat Swamps',
    theme: 'swamp',
    framing: 'panoramic',
    sceneId: 'swamp',
    poiPool: ['great_cypress', 'blight_mire', 'wisp_fen', 'merchant_train'],
    enterText: 'Soft peat gives underfoot and low mist clings to the',
    stepLines: [
      'Shallow dark water ripples around knobby cypress knees.',
      'Mist drifts slowly between moss-draped boughs and sunken logs.',
      'Sodden reeds lean over quiet pools of olive-brown peat.',
      'Distant marsh-water glints pale beneath a bruised sky.',
    ],
    lookText: 'Gnarled silhouettes and mist-veiled marsh water stretch ahead.',
  },
};

/**
 * Mulberry32 PRNG for deterministic or fresh procedural runs.
 */
function createRng(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(list, rng) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Extensible single-biome expedition generator (ready for 10x10 master biomes
 * or 5x5 nested POI pages in upcoming beats).
 */
export function generateBiomeGrid(biomeId, size = 10, seed = Date.now(), poiCount = 5) {
  const rng = createRng(seed);
  const biome = BIOMES[biomeId] ?? BIOMES.plains;
  const center = Math.floor(size / 2);

  const grid = [];
  const candidates = [];
  for (let y = 0; y < size; y++) {
    const row = [];
    for (let x = 0; x < size; x++) {
      row.push({
        x,
        y,
        biomeId: biome.id,
        poiId: null,
        flavorIndex: Math.floor(rng() * 4),
      });
      if (x !== center || y !== center) {
        candidates.push({ x, y });
      }
    }
    grid.push(row);
  }

  const pickedCoords = shuffle(candidates, rng).slice(0, poiCount);
  const pool = biome.poiPool ?? [];
  pickedCoords.forEach((coord, idx) => {
    if (pool.length === 0) return;
    grid[coord.y][coord.x].poiId = pool[idx % pool.length];
  });

  return grid;
}

/**
 * v0.2 5x5 Showcase Grid:
 * Blends Forest (north), Plains (center — start at 2,2), and Swamps (south)
 * with all 8 named POIs placed cleanly inside their matching master biomes.
 */
export function generateShowcaseGrid(seed = Date.now()) {
  const rng = createRng(seed);
  const size = GRID_SIZE;
  const grid = [];

  const buckets = {
    forest: [],
    plains: [],
    swamp: [],
  };

  for (let y = 0; y < size; y++) {
    const row = [];
    for (let x = 0; x < size; x++) {
      let biomeId;
      if (y === 0 || (y === 1 && x !== 2 && x !== 3)) {
        biomeId = 'forest';
      } else if (y === 4 || (y === 3 && x !== 1 && x !== 2)) {
        biomeId = 'swamp';
      } else {
        biomeId = 'plains';
      }

      const tile = {
        x,
        y,
        biomeId,
        poiId: null,
        flavorIndex: Math.floor(rng() * 4),
      };
      row.push(tile);

      // Keep starting center tile (2,2) open panoramic Plains
      if (!(x === 2 && y === 2)) {
        buckets[biomeId].push(tile);
      }
    }
    grid.push(row);
  }

  const placePois = (biomeId, poiIds) => {
    const slots = shuffle(buckets[biomeId], rng);
    poiIds.forEach((poiId, idx) => {
      if (slots[idx]) {
        slots[idx].poiId = poiId;
      }
    });
  };

  placePois('plains', ['wild_camp', 'warrens', 'merchant_train']);
  placePois('forest', ['old_growth', 'enchanted_copse']);
  placePois('swamp', ['great_cypress', 'blight_mire', 'wisp_fen']);

  return grid;
}

export function createInitialState(options = {}) {
  const seed = options.seed ?? Date.now();
  const grid = options.biomeId
    ? generateBiomeGrid(options.biomeId, options.size ?? 10, seed)
    : generateShowcaseGrid(seed);
  const size = grid.length;
  const center = Math.floor(size / 2);

  return {
    width: size,
    height: size,
    grid,
    x: center,
    y: center,
    facing: 'N',
    stepCount: 0,
  };
}

export function getBiome(biomeId) {
  return BIOMES[biomeId] ?? BIOMES.plains;
}

export function getPoi(poiId) {
  return poiId ? POIS[poiId] ?? null : null;
}

export function getTile(state, x, y) {
  if (x < 0 || y < 0 || x >= state.width || y >= state.height) {
    return null;
  }
  return state.grid[y][x];
}

export function getCurrentTile(state) {
  return getTile(state, state.x, state.y);
}

export function getCurrentBiome(state) {
  return getBiome(getCurrentTile(state).biomeId);
}

export function getCurrentPoi(state) {
  return getPoi(getCurrentTile(state).poiId);
}

/**
 * Returns the active visual presentation descriptor for the current tile:
 * either a cinched-in POI vignette/interior or the surrounding panoramic biome.
 */
export function getViewportScene(state) {
  const biome = getCurrentBiome(state);
  const poi = getCurrentPoi(state);
  if (poi) {
    return {
      sceneId: poi.sceneId,
      framing: poi.framing,
      title: poi.name,
      biomeId: biome.id,
      theme: biome.theme,
      isPoi: true,
    };
  }
  return {
    sceneId: biome.sceneId,
    framing: biome.framing,
    title: biome.name,
    biomeId: biome.id,
    theme: biome.theme,
    isPoi: false,
  };
}

export function getTileAhead(state) {
  const vec = DIRECTION_VECTORS[state.facing];
  return getTile(state, state.x + vec.dx, state.y + vec.dy);
}

/**
 * Pure movement: steps 1 tile forward; blocks cleanly at perimeter walls.
 */
export function moveForward(state) {
  const vec = DIRECTION_VECTORS[state.facing];
  const nextX = state.x + vec.dx;
  const nextY = state.y + vec.dy;
  const currentTile = getCurrentTile(state);
  const targetTile = getTile(state, nextX, nextY);

  if (!targetTile) {
    return {
      state,
      moved: false,
      blocked: true,
      biomeChanged: false,
      poiEntered: null,
      poiLeft: null,
      tile: currentTile,
      directionLabel: vec.label,
    };
  }

  const nextState = {
    ...state,
    x: nextX,
    y: nextY,
    stepCount: state.stepCount + 1,
  };

  return {
    state: nextState,
    moved: true,
    blocked: false,
    biomeChanged: targetTile.biomeId !== currentTile.biomeId,
    poiEntered: targetTile.poiId ? getPoi(targetTile.poiId) : null,
    poiLeft: currentTile.poiId && !targetTile.poiId ? getPoi(currentTile.poiId) : null,
    tile: targetTile,
    directionLabel: vec.label,
  };
}

function rotateFacing(state, stepDelta, deltaDeg) {
  const idx = CARDINALS.indexOf(state.facing);
  const nextFacing = CARDINALS[(idx + stepDelta + CARDINALS.length) % CARDINALS.length];
  return {
    state: { ...state, facing: nextFacing },
    previousFacing: state.facing,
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
 * Context-sensitive Confirm / Action inspection for v0.2 exploration.
 */
export function inspectSurroundings(state) {
  const currentTile = getCurrentTile(state);
  const currentBiome = getBiome(currentTile.biomeId);
  const currentPoi = getPoi(currentTile.poiId);
  const aheadTile = getTileAhead(state);
  const facingLabel = DIRECTION_VECTORS[state.facing].label;

  const baseDesc = currentPoi ? currentPoi.lookText : currentBiome.lookText;
  const hereLabel = currentPoi ? currentPoi.name : currentBiome.name;

  if (!aheadTile) {
    return {
      tile: currentTile,
      hereLabel,
      facingLabel,
      aheadStatus: 'wall',
      summary: `${baseDesc} To the ${facingLabel.toLowerCase()}, the region's outer edge bars the way.`,
    };
  }

  const aheadPoi = getPoi(aheadTile.poiId);
  if (aheadPoi) {
    return {
      tile: currentTile,
      hereLabel,
      facingLabel,
      aheadStatus: 'poi',
      summary: `${baseDesc} Just ${facingLabel.toLowerCase()}, you spot signs of ${aheadPoi.name}.`,
    };
  }

  const aheadBiome = getBiome(aheadTile.biomeId);
  if (aheadBiome.id !== currentBiome.id) {
    return {
      tile: currentTile,
      hereLabel,
      facingLabel,
      aheadStatus: 'threshold',
      summary: `${baseDesc} To the ${facingLabel.toLowerCase()}, the terrain shifts toward ${aheadBiome.name}.`,
    };
  }

  return {
    tile: currentTile,
    hereLabel,
    facingLabel,
    aheadStatus: 'open',
    summary: `${baseDesc} Open ground continues ${facingLabel.toLowerCase()} through ${currentBiome.name}.`,
  };
}
