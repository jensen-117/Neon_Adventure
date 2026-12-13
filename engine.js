/**
 * Neon Adventure — Headless Game Engine (Beat 0)
 * Pure state and movement/turn logic. Zero DOM access.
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
 * Minimal placeholder biomes for Beat 0 palette, ASCII, and traversal testing.
 */
export const BIOMES = {
  sector_cyan: {
    id: 'sector_cyan',
    name: 'SIGNAL CONCOURSE',
    theme: 'sector_cyan',
    ascii: [
      '  .  |   /\\   |  .  ',
      ' ----+  /  \\  +---- ',
      '  |  | | () | |  |  ',
      ' /====\\|____|/====\\ ',
      '======[______]======',
    ].join('\n'),
    enterText: 'Cold phosphor hums overhead. You cross into the Signal Concourse.',
    stepLines: [
      'Rain-slick concrete mirrors the faint cyan strip lights.',
      'Static ticks softly from an overhead conduit.',
      'Your footsteps echo down the narrow grid corridor.',
      'A recessed beacon pulses once and goes quiet.',
    ],
    lookText: 'Clean wire-line walls and damp slate stretch across this sector.',
  },
  sector_amber: {
    id: 'sector_amber',
    name: 'SODIUM OVERPASS',
    theme: 'sector_amber',
    ascii: [
      '  _   ___||___   _  ',
      ' / \\ /  ====  \\ / \\ ',
      '|===|  /    \\  |===|',
      ' \\_/ _/______\\_ \\_/ ',
      '====//========\\\\====',
    ].join('\n'),
    enterText: 'Warm amber haze washes over the deck. You enter the Sodium Overpass.',
    stepLines: [
      'Sodium lamps cast sharp amber seams across the steel grate.',
      'Dry heat rises through the perforated walkway.',
      'Distant girders vibrate with a low metallic thrum.',
      'Dust motes drift lazily through a slanting amber beam.',
    ],
    lookText: 'Riveted catwalks and humming sodium tubes line the overpass.',
  },
};

const BIOME_IDS = Object.keys(BIOMES);

/**
 * Simple deterministic PRNG (Mulberry32) so maps can be seeded for testing
 * or randomized cleanly on each fresh run.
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

/**
 * Procedurally generates a 5x5 grid with two contiguous-feeling biome zones.
 * Guarantees the starting center tile (2, 2) is sector_cyan and at least one
 * adjacent region is sector_amber so biome transitions are easy to test.
 */
export function generateGrid(size = GRID_SIZE, seed = Date.now()) {
  const rng = createRng(seed);
  const center = Math.floor(size / 2);

  // Place the secondary biome anchor on a random outer quadrant for natural regions
  const corners = [
    { x: 0, y: 0 },
    { x: size - 1, y: 0 },
    { x: 0, y: size - 1 },
    { x: size - 1, y: size - 1 },
  ];
  const amberAnchor = corners[Math.floor(rng() * corners.length)];
  const cyanAnchor = {
    x: size - 1 - amberAnchor.x,
    y: size - 1 - amberAnchor.y,
  };

  const grid = [];
  let amberCount = 0;

  for (let y = 0; y < size; y++) {
    const row = [];
    for (let x = 0; x < size; x++) {
      let biomeId;
      if (x === center && y === center) {
        biomeId = 'sector_cyan';
      } else {
        const distCyan = Math.hypot(x - cyanAnchor.x, y - cyanAnchor.y);
        const distAmber = Math.hypot(x - amberAnchor.x, y - amberAnchor.y);
        const jitter = (rng() - 0.5) * 1.1;
        biomeId = distAmber + jitter < distCyan ? 'sector_amber' : 'sector_cyan';
      }

      if (biomeId === 'sector_amber') amberCount++;

      row.push({
        x,
        y,
        biomeId,
        flavorIndex: Math.floor(rng() * 4),
      });
    }
    grid.push(row);
  }

  // Fallback guarantee: ensure at least a visible cluster of sector_amber exists
  if (amberCount < 4) {
    grid[amberAnchor.y][amberAnchor.x].biomeId = 'sector_amber';
    const adjX = amberAnchor.x === 0 ? 1 : size - 2;
    const adjY = amberAnchor.y === 0 ? 1 : size - 2;
    grid[amberAnchor.y][adjX].biomeId = 'sector_amber';
    grid[adjY][amberAnchor.x].biomeId = 'sector_amber';
    grid[adjY][adjX].biomeId = 'sector_amber';
  }

  return grid;
}

export function createInitialState(options = {}) {
  const width = options.size ?? GRID_SIZE;
  const height = width;
  const seed = options.seed ?? Date.now();
  const grid = generateGrid(width, seed);
  const startX = Math.floor(width / 2);
  const startY = Math.floor(height / 2);

  return {
    width,
    height,
    grid,
    x: startX,
    y: startY,
    facing: 'N',
    stepCount: 0,
  };
}

export function getBiome(biomeId) {
  return BIOMES[biomeId] ?? BIOMES[BIOME_IDS[0]];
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

export function getTileAhead(state) {
  const vec = DIRECTION_VECTORS[state.facing];
  return getTile(state, state.x + vec.dx, state.y + vec.dy);
}

/**
 * Pure movement: steps 1 tile in the current facing direction.
 * Blocks cleanly at grid boundaries.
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
      previousBiomeId: currentTile.biomeId,
      currentBiomeId: currentTile.biomeId,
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
    previousBiomeId: currentTile.biomeId,
    currentBiomeId: targetTile.biomeId,
    tile: targetTile,
    directionLabel: vec.label,
  };
}

function rotateFacing(state, stepDelta, deltaDeg) {
  const idx = CARDINALS.indexOf(state.facing);
  const nextFacing = CARDINALS[(idx + stepDelta + CARDINALS.length) % CARDINALS.length];
  const nextState = {
    ...state,
    facing: nextFacing,
  };

  return {
    state: nextState,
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
 * Context-sensitive Confirm / Action inspection for Beat 0 exploration.
 */
export function inspectSurroundings(state) {
  const currentTile = getCurrentTile(state);
  const currentBiome = getBiome(currentTile.biomeId);
  const aheadTile = getTileAhead(state);
  const facingLabel = DIRECTION_VECTORS[state.facing].label;

  if (!aheadTile) {
    return {
      tile: currentTile,
      biome: currentBiome,
      aheadTile: null,
      aheadBiome: null,
      facingLabel,
      summary: `${currentBiome.lookText} Directly ${facingLabel.toLowerCase()}, the perimeter wall seals the sector.`,
    };
  }

  const aheadBiome = getBiome(aheadTile.biomeId);
  const aheadNote =
    aheadBiome.id !== currentBiome.id
      ? `Just ${facingLabel.toLowerCase()}, the palette shifts toward ${aheadBiome.name}.`
      : `The path ${facingLabel.toLowerCase()} stays inside ${currentBiome.name}.`;

  return {
    tile: currentTile,
    biome: currentBiome,
    aheadTile,
    aheadBiome,
    facingLabel,
    summary: `${currentBiome.lookText} ${aheadNote}`,
  };
}
