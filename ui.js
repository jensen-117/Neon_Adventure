/**
 * Neon Adventure — Console UI Controller & Low-Res Vista Renderer (v0.3)
 * Connects tactile 1-bit buttons & keyboard controls to engine.js,
 * renders Bayer-dithered City skyline, spinning stone Rune Gate wheel,
 * panoramic biomes & cinched POIs, active fog-of-war Map, and D-pad Menus.
 */

import {
  CITY_LOCATIONS,
  createInitialState,
  deployToBiome,
  DIRECTION_VECTORS,
  enterPoiOrDeeper,
  getActiveFrame,
  getBiome,
  getCurrentTile,
  getFrameTitle,
  getPoi,
  getViewportScene,
  inspectSurroundings,
  moveCityCursor,
  moveForward,
  moveRuneCursor,
  openRuneGate,
  retreatLayer,
  returnToCity,
  RUNE_DESTINATIONS,
  tileKey,
  turn180,
  turnLeft,
  turnRight,
} from './engine.js';

const MAX_LOG_ENTRIES = 60;
const TYPEWRITER_MS = 14;
const CANVAS_W = 96;
const CANVAS_H = 48;
const PAN_PER_QUARTER = 36;
const AMBIENT_TICK_MS = 200;

const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const FACING_ARROWS = { N: '▲', E: '►', S: '▼', W: '◄' };

const dom = {
  console: document.getElementById('console'),
  screen: document.getElementById('screen'),
  sceneTitle: document.getElementById('scene-title'),
  ditherVeil: document.getElementById('dither-veil'),
  flashVeil: document.getElementById('flash-veil'),
  canvas: document.getElementById('viewport-canvas'),
  compassDial: document.getElementById('compass-dial'),
  compassLabel: document.getElementById('compass-aria-label'),
  cardinalGroups: Array.from(document.querySelectorAll('.compass-cardinal-group')),
  stageFrame: document.getElementById('stage-frame'),
  stage: document.getElementById('stage'),
  log: document.getElementById('log'),
  mapView: document.getElementById('map-view'),
  mapTitle: document.getElementById('map-title'),
  mapStatus: document.getElementById('map-status'),
  mapGrid: document.getElementById('map-grid'),
  mapLegend: document.getElementById('map-legend'),
  menuView: document.getElementById('menu-view'),
  menuTitle: document.getElementById('menu-title'),
  menuSubtitle: document.getElementById('menu-subtitle'),
  menuList: document.getElementById('menu-list'),
  menuNote: document.getElementById('menu-note'),
  deckNote: document.getElementById('deck-note'),
  btnMap: document.getElementById('btn-map'),
  btnMenu: document.getElementById('btn-menu'),
  buttons: Array.from(document.querySelectorAll('[data-action]')),
};

const ctx = dom.canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;
const frameImage = ctx.createImageData(CANVAS_W, CANVAS_H);
const pixels = frameImage.data;

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let state = createInitialState();
let dialAngle = 0;
let currentPan = 0;
let targetPan = 0;
let panAnimId = null;
let ambientTick = 0;
let activeTypewriter = null;
let lastStepIndex = -1;

// Middle-stage sub-modes while exploring: 'log' | 'map' | 'pause'
let exploreOverlay = 'log';
let pauseCursor = 0;
let cityNote = 'Select a destination along the avenue.';

/* ==========================================================================
   Low-Res Pixel Canvas Primitives (Exact RGB + 4x4 Bayer Dithering)
   ========================================================================== */

function setPx(x, y, rgb) {
  const ix = x | 0;
  const iy = y | 0;
  if (ix < 0 || iy < 0 || ix >= CANVAS_W || iy >= CANVAS_H) return;
  const i = (iy * CANVAS_W + ix) * 4;
  pixels[i] = rgb[0];
  pixels[i + 1] = rgb[1];
  pixels[i + 2] = rgb[2];
  pixels[i + 3] = 255;
}

function ditherPick(x, y, t, colA, colB) {
  if (t <= 0) return colA;
  if (t >= 1) return colB;
  const threshold = (BAYER4[y & 3][x & 3] + 0.5) / 16;
  return t > threshold ? colB : colA;
}

function hash2d(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function wrapAngle(x, pan) {
  return (((x + pan) % 144) + 144) % 144;
}

function applyCinchedBorder(x, y, rgb, innerColor = [8, 7, 6]) {
  const edgeX = Math.min(x, CANVAS_W - 1 - x);
  const edgeY = Math.min(y, CANVAS_H - 1 - y);
  const edge = Math.min(edgeX * 0.72, edgeY);
  if (edge < 3) return [0, 0, 0];
  if (edge < 7) {
    return ditherPick(x, y, (7 - edge) / 4, rgb, innerColor);
  }
  return rgb;
}

/* ==========================================================================
   Hub City & Rune Gate Canvas Scenes
   ========================================================================== */

/**
 * Haven Avenue: sunny blue sky, drifting clouds, shadowed tall wooden skyline,
 * warm closer timber buildings, and a cobblestone road scrolling at bottom.
 */
function drawCity(pan, _step, tick) {
  const SKY_TOP = [66, 138, 210];
  const SKY_LOW = [174, 216, 238];
  const CLOUD_BRIGHT = [242, 243, 236];
  const CLOUD_SHADE = [194, 206, 214];
  const BACK_TOWER = [52, 50, 62];
  const BACK_ROOF = [38, 36, 48];
  const ROOF_TERRACOTTA = [142, 74, 48];
  const ROOF_SHADE = [96, 48, 32];
  const WALL_PLASTER = [204, 178, 134];
  const WALL_TIMBER = [108, 72, 42];
  const WALL_DARK = [64, 42, 26];
  const WINDOW_WARM = [244, 198, 92];
  const ROAD_LIGHT = [146, 134, 114];
  const ROAD_MID = [104, 94, 78];
  const ROAD_DARK = [66, 58, 48];

  const cloudShift = pan * 0.3 + tick * 0.25;
  const backShift = pan * 0.55;
  const foreShift = pan;

  for (let y = 0; y < CANVAS_H; y++) {
    for (let x = 0; x < CANVAS_W; x++) {
      let rgb;

      // Base sunny sky & cloud strips
      const skyT = Math.min(1, y / 28);
      rgb = ditherPick(x, y, skyT, SKY_TOP, SKY_LOW);

      const cRad = (wrapAngle(x, cloudShift) / 144) * Math.PI * 2;
      if (y >= 3 && y <= 7 && Math.sin(cRad * 2) + Math.cos(cRad * 5) * 0.4 > 0.25) {
        rgb = y <= 5 ? CLOUD_BRIGHT : ditherPick(x, y, 0.55, CLOUD_BRIGHT, CLOUD_SHADE);
      } else if (y >= 10 && y <= 13 && Math.cos(cRad * 3 + 1.1) > 0.4) {
        rgb = y <= 11 ? CLOUD_BRIGHT : ditherPick(x, y, 0.55, CLOUD_SHADE, SKY_LOW);
      }

      // Shadowed tall wooden skyline in the background
      const bx = wrapAngle(x, backShift);
      const bSlot = Math.floor(bx / 18);
      const bLocal = bx % 18;
      const towerH = 11 + ((bSlot * 7) % 10);
      const gable = Math.abs(bLocal - 9);
      const backTop = towerH + Math.floor(gable * 0.55);
      if (y >= backTop && y < 36 && bLocal >= 1 && bLocal <= 16) {
        rgb = y < backTop + 3 ? BACK_ROOF : BACK_TOWER;
      }

      // Closer warm timber houses with pitched roofs & warm windows
      const fx = wrapAngle(x, foreShift);
      const fSlot = Math.floor(fx / 24);
      const fLocal = fx % 24;
      const isAlley = fLocal < 2 || fLocal > 22;
      if (!isAlley) {
        const houseTop = 18 + ((fSlot * 5) % 5);
        const eaveY = houseTop + 6;
        const roofSpan = Math.abs(fLocal - 12);
        if (y >= houseTop + Math.floor(roofSpan * 0.55) && y < eaveY) {
          rgb = fLocal < 12 ? ROOF_TERRACOTTA : ROOF_SHADE;
        } else if (y >= eaveY && y < 37) {
          // Half-timber plaster & wooden beams
          const beam = fLocal === 2 || fLocal === 12 || fLocal === 22 || y === eaveY || y === eaveY + 6;
          rgb = beam ? WALL_TIMBER : WALL_PLASTER;
          if (fLocal > 12 && !beam) rgb = ditherPick(x, y, 0.35, WALL_PLASTER, WALL_TIMBER);

          // Warm lit casement windows & doorways
          const winX = (fLocal >= 5 && fLocal <= 8) || (fLocal >= 16 && fLocal <= 19);
          if (winX && y >= eaveY + 2 && y <= eaveY + 4) {
            rgb = WINDOW_WARM;
          }
          if (fLocal >= 10 && fLocal <= 14 && y >= 31 && y < 37) {
            rgb = WALL_DARK;
          }
        }
      }

      // Cobblestone road scrolling across the bottom
      if (y >= 37) {
        const ry = y - 37;
        const rx = wrapAngle(x, foreShift * 1.25);
        const cobbleOffset = (Math.floor(ry / 3) % 2) * 4;
        const seamX = (rx + cobbleOffset) % 8 === 0;
        const seamY = ry % 3 === 0;
        if (ry === 0) {
          rgb = ROAD_DARK;
        } else if (seamX || seamY) {
          rgb = ROAD_DARK;
        } else {
          rgb = ditherPick(x, y, ry / 11, ROAD_LIGHT, ROAD_MID);
        }
      }

      setPx(x, y, rgb);
    }
  }
}

/**
 * Rune Gate: slowly spinning carved stone wheel inset with biome-colored wisp runes,
 * mounted against an ancient cut-stone wall under open sky.
 */
function drawRuneGate(_pan, _step, tick, activeIndex = 0) {
  const SKY_TOP = [68, 134, 198];
  const SKY_LOW = [166, 206, 232];
  const WALL_LIGHT = [132, 124, 112];
  const WALL_MID = [96, 90, 82];
  const WALL_DARK = [58, 54, 48];
  const WHEEL_LIGHT = [164, 154, 138];
  const WHEEL_MID = [118, 110, 98];
  const WHEEL_DARK = [68, 62, 56];
  const CORE_GLOW = [255, 246, 212];

  // Six wisp slots on the carved stone wheel (first 3 live biomes + 3 distant realms)
  const WISP_COLORS = [
    [232, 190, 82],  // Sunlit Plains (warm gold)
    [86, 196, 120],  // Deep Forest (woodland emerald)
    [99, 191, 168],  // Peat Swamps (marsh teal)
    [194, 126, 74],  // Distant hearth/volcanic ember
    [146, 162, 196], // Distant frost/mountain slate
    [236, 224, 186], // Distant Holy Ground light
  ];

  const cx = 48;
  const cy = 27;
  const activeColor = WISP_COLORS[activeIndex % WISP_COLORS.length];
  // Slow steady wheel rotation + subtle alignment angle toward the active rune
  const spin = tick * 0.08 - activeIndex * ((Math.PI * 2) / WISP_COLORS.length);

  const wisps = WISP_COLORS.map((col, idx) => {
    const a = spin + idx * ((Math.PI * 2) / WISP_COLORS.length) - Math.PI / 2;
    return {
      x: cx + Math.cos(a) * 12.5,
      y: cy + Math.sin(a) * 12.5,
      color: col,
      active: idx === activeIndex,
    };
  });

  for (let y = 0; y < CANVAS_H; y++) {
    for (let x = 0; x < CANVAS_W; x++) {
      let rgb;

      // Open sky above the ancient stone gate wall
      const wallTop = 10 + (Math.abs(x - cx) < 22 ? -2 : 0);
      if (y < wallTop) {
        rgb = ditherPick(x, y, y / Math.max(1, wallTop), SKY_TOP, SKY_LOW);
      } else {
        // Weathered cut-stone masonry blocks
        const row = Math.floor((y - wallTop) / 6);
        const bx = (x + (row % 2) * 8) % 16;
        const by = (y - wallTop) % 6;
        if (by === 0 || bx === 0) {
          rgb = WALL_DARK;
        } else {
          rgb = ditherPick(x, y, (y - wallTop) / 38, WALL_LIGHT, WALL_MID);
        }
      }

      // Carved spinning stone wheel centered on the wall
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);

      if (dist <= 18.5) {
        if (dist > 17) {
          rgb = WALL_DARK;
        } else if (dist >= 9) {
          // Outer carved stone ring with rotating spoke notches
          const spoke = Math.abs(Math.sin((ang - spin) * 3));
          rgb = spoke < 0.14 ? WHEEL_DARK : ditherPick(x, y, (dist - 9) / 8, WHEEL_LIGHT, WHEEL_MID);
        } else if (dist >= 6.5) {
          rgb = WHEEL_DARK;
        } else {
          // Inner rune aperture glowing softly with the tuned biome's wisp light
          const t = dist / 6.5;
          rgb = ditherPick(x, y, t, CORE_GLOW, activeColor);
        }
      }

      // Biome-colored wisp stones orbiting along the carved wheel
      for (const w of wisps) {
        const wd = Math.hypot(x - w.x, y - w.y);
        const radius = w.active ? 4.4 : 2.6;
        if (wd < radius) {
          rgb = ditherPick(x, y, 1 - wd / radius, rgb, w.color);
        }
        if (wd < (w.active ? 1.8 : 1.1)) {
          rgb = w.active ? CORE_GLOW : w.color;
        }
      }

      setPx(x, y, rgb);
    }
  }
}

/* ==========================================================================
   Panoramic Master Biome Renderers (Classic Warm Fantasy Palettes)
   ========================================================================== */

function drawPlains(pan, stepPhase, tick) {
  const SKY_TOP = [62, 134, 206];
  const SKY_MID = [112, 178, 228];
  const SKY_LOW = [188, 224, 238];
  const CLOUD_SHADE = [194, 210, 220];
  const CLOUD_BRIGHT = [245, 246, 238];
  const HILL_FAR = [126, 176, 74];
  const HILL_GOLD = [214, 194, 82];
  const GRASS_LIGHT = [156, 208, 76];
  const GRASS_SPRING = [88, 178, 72];
  const GRASS_DEEP = [48, 124, 54];
  const GRASS_DARK = [26, 72, 36];
  const FLOWER_SUN = [244, 216, 94];

  const cloudShift = pan * 0.45 + tick * 0.32;

  for (let y = 0; y < CANVAS_H; y++) {
    for (let x = 0; x < CANVAS_W; x++) {
      const wx = wrapAngle(x, pan);
      const rad = (wx / 144) * Math.PI * 2;
      const horizon = 20 + Math.round(Math.sin(rad * 2) * 2.2 + Math.cos(rad * 3 + 0.8) * 1.3);

      let rgb;
      if (y < horizon) {
        const skyT = y / Math.max(1, horizon);
        rgb =
          skyT < 0.55
            ? ditherPick(x, y, skyT / 0.55, SKY_TOP, SKY_MID)
            : ditherPick(x, y, (skyT - 0.55) / 0.45, SKY_MID, SKY_LOW);

        const cRad = (wrapAngle(x, cloudShift) / 144) * Math.PI * 2;
        if (y >= 4 && y <= 8 && Math.sin(cRad * 2) + Math.cos(cRad * 5) * 0.4 > 0.25) {
          rgb = y <= 6 ? CLOUD_BRIGHT : ditherPick(x, y, 0.55, CLOUD_BRIGHT, CLOUD_SHADE);
        } else if (y >= 11 && y <= 14 && Math.cos(cRad * 3 + 1.4) > 0.35) {
          rgb = y <= 12 ? CLOUD_BRIGHT : ditherPick(x, y, 0.6, CLOUD_SHADE, SKY_LOW);
        }
      } else {
        const dy = y - horizon;
        const groundT = dy / Math.max(1, CANVAS_H - horizon);
        const wave = Math.sin(rad * 3 + dy * 0.28 + stepPhase * 0.7);

        if (dy < 3) rgb = wave > 0.1 ? HILL_GOLD : HILL_FAR;
        else if (groundT < 0.42) rgb = ditherPick(x, y, (groundT - 0.1) / 0.32 + wave * 0.15, HILL_GOLD, GRASS_LIGHT);
        else if (groundT < 0.74) rgb = ditherPick(x, y, (groundT - 0.42) / 0.32, GRASS_SPRING, GRASS_DEEP);
        else rgb = ditherPick(x, y, (groundT - 0.74) / 0.26, GRASS_DEEP, GRASS_DARK);

        const tuftNoise = hash2d(Math.floor(wx * 0.5) + stepPhase * 3, Math.floor(y * 0.5));
        if (dy > 6 && tuftNoise > 0.93) {
          rgb = (y + tick) % 3 === 0 ? FLOWER_SUN : GRASS_LIGHT;
        } else if (dy > 14 && tuftNoise < 0.08) {
          rgb = GRASS_DARK;
        }
      }

      setPx(x, y, rgb);
    }
  }
}

function drawForest(pan, stepPhase, tick) {
  const SKY_TOP = [74, 144, 208];
  const SKY_LOW = [156, 206, 232];
  const CANOPY_TIP = [110, 188, 88];
  const LEAF_MID = [50, 132, 66];
  const LEAF_DEEP = [24, 82, 46];
  const LEAF_SHADOW = [12, 42, 24];
  const BARK_LIGHT = [138, 92, 54];
  const BARK_DARK = [74, 44, 24];
  const FLOOR_MOSS = [46, 102, 50];
  const FLOOR_LOAM = [58, 38, 22];
  const FLOOR_DARK = [16, 26, 16];
  const SUN_MOTE = [188, 232, 122];

  for (let y = 0; y < CANVAS_H; y++) {
    for (let x = 0; x < CANVAS_W; x++) {
      const wx = wrapAngle(x, pan);
      const rad = (wx / 144) * Math.PI * 2;
      const canopyTop = 8 + Math.round(Math.sin(rad * 4) * 2.5 + Math.cos(rad * 7) * 1.8);
      const groundLine = 31 + Math.round(Math.sin(rad * 2 + 0.5) * 1.4);

      let rgb;
      if (y < canopyTop) {
        rgb = ditherPick(x, y, y / Math.max(1, canopyTop), SKY_TOP, SKY_LOW);
      } else if (y < groundLine) {
        const layerT = (y - canopyTop) / Math.max(1, groundLine - canopyTop);
        const foliageWave = Math.sin(rad * 6 + y * 0.4) * 0.25;
        if (layerT < 0.28) rgb = ditherPick(x, y, layerT / 0.28 + foliageWave, CANOPY_TIP, LEAF_MID);
        else if (layerT < 0.65) rgb = ditherPick(x, y, (layerT - 0.28) / 0.37 + foliageWave, LEAF_MID, LEAF_DEEP);
        else rgb = ditherPick(x, y, (layerT - 0.65) / 0.35, LEAF_DEEP, LEAF_SHADOW);

        const trunkSlot = (wx + 9) % 24;
        const midTrunk = (wx + 17) % 18;
        if (y > canopyTop + 4 && trunkSlot >= 10 && trunkSlot <= 13) {
          rgb = trunkSlot === 11 ? BARK_LIGHT : BARK_DARK;
        } else if (y > canopyTop + 7 && midTrunk >= 7 && midTrunk <= 8) {
          rgb = BARK_DARK;
        }
        if (hash2d(Math.floor(wx), y + (tick % 2)) > 0.988 && layerT < 0.55) {
          rgb = SUN_MOTE;
        }
      } else {
        const dy = y - groundLine;
        const floorT = dy / Math.max(1, CANVAS_H - groundLine);
        const dapple = Math.sin(rad * 5 + dy * 0.35 + stepPhase * 0.9);
        if (dapple > 0.55 && floorT < 0.65) rgb = ditherPick(x, y, floorT, CANOPY_TIP, FLOOR_MOSS);
        else if (floorT < 0.55) rgb = ditherPick(x, y, floorT / 0.55, FLOOR_MOSS, FLOOR_LOAM);
        else rgb = ditherPick(x, y, (floorT - 0.55) / 0.45, FLOOR_LOAM, FLOOR_DARK);
      }

      setPx(x, y, rgb);
    }
  }
}

function drawSwamp(pan, stepPhase, tick) {
  const SKY_TOP = [54, 68, 82];
  const SKY_MIST = [122, 146, 140];
  const MIST_PALE = [174, 192, 182];
  const TREE_DARK = [28, 24, 22];
  const TREE_BARK = [62, 48, 38];
  const MOSS_HANG = [74, 102, 74];
  const WATER_DARK = [22, 30, 26];
  const WATER_MUD = [48, 56, 38];
  const WATER_REFLECT = [96, 124, 122];
  const WATER_GLINT = [184, 220, 208];

  const mistShift = pan * 0.4 + tick * 0.25;

  for (let y = 0; y < CANVAS_H; y++) {
    for (let x = 0; x < CANVAS_W; x++) {
      const wx = wrapAngle(x, pan);
      const rad = (wx / 144) * Math.PI * 2;
      const treeline = 25 + Math.round(Math.sin(rad * 3) * 1.5);

      let rgb;
      if (y < treeline) {
        const skyT = y / Math.max(1, treeline);
        rgb =
          skyT < 0.6
            ? ditherPick(x, y, skyT / 0.6, SKY_TOP, SKY_MIST)
            : ditherPick(x, y, (skyT - 0.6) / 0.4, SKY_MIST, MIST_PALE);

        const treeMod = (wx + 6) % 28;
        if (y >= 6 && y <= 14 && Math.abs(treeMod - 14) < 8 - Math.abs(y - 10) * 0.7) {
          rgb = y > 11 ? MOSS_HANG : TREE_DARK;
        }
        if (y > 13 && y < 21 && (treeMod === 9 || treeMod === 18) && ((y + Math.floor(wx)) % 2 === 0)) {
          rgb = MOSS_HANG;
        }
        if (y >= 12 && Math.abs(treeMod - 14) <= (y > 19 ? 2 : 1)) {
          rgb = treeMod === 14 ? TREE_BARK : TREE_DARK;
        }
      } else {
        const dy = y - treeline;
        const waterT = dy / Math.max(1, CANVAS_H - treeline);
        const ripple = Math.sin(rad * 4 + dy * 0.9 + tick * 0.4 + stepPhase);
        rgb =
          ripple > 0.68
            ? ditherPick(x, y, waterT, WATER_REFLECT, WATER_MUD)
            : ditherPick(x, y, waterT, WATER_MUD, WATER_DARK);

        if (dy > 2 && dy % 5 === 0 && hash2d(Math.floor(wx * 0.35), y + Math.floor(tick * 0.5)) > 0.92) {
          rgb = WATER_GLINT;
        }
        const reedSlot = (wx + stepPhase * 5) % 19;
        if (dy > 9 && (reedSlot === 2 || reedSlot === 3) && y > CANVAS_H - 12 + (reedSlot === 3 ? 3 : 0)) {
          rgb = TREE_DARK;
        }
      }

      const mx = wrapAngle(x, mistShift);
      if (y >= 22 && y <= 26 && Math.sin((mx / 144) * Math.PI * 6) > 0.15) {
        rgb = ditherPick(x, y, 0.35, rgb, MIST_PALE);
      }

      setPx(x, y, rgb);
    }
  }
}

/* ==========================================================================
   Cinched-In POI Renderers
   ========================================================================== */

function drawWarrens(tick) {
  const R0 = [196, 148, 92];
  const R1 = [142, 94, 52];
  const R2 = [86, 52, 26];
  const R3 = [38, 20, 10];
  const MAW = [4, 2, 2];
  const ROOT = [110, 74, 40];
  const pulse = Math.sin(tick * 0.25) * 0.02;

  for (let y = 0; y < CANVAS_H; y++) {
    for (let x = 0; x < CANVAS_W; x++) {
      const dx = (x - 48) / 36;
      const dy = (y - 25.9) / 21;
      const d = Math.hypot(dx, dy) + Math.sin(Math.atan2(dy, dx) * 5) * 0.04 + pulse;

      let rgb;
      if (d < 0.3) rgb = MAW;
      else if (d < 0.52) rgb = ditherPick(x, y, (d - 0.3) / 0.22, MAW, R3);
      else if (d < 0.76) rgb = ditherPick(x, y, (d - 0.52) / 0.24, R3, R2);
      else if (d < 1.02) rgb = ditherPick(x, y, (d - 0.76) / 0.26, R2, R1);
      else rgb = ditherPick(x, y, Math.min(1, (d - 1.02) / 0.32), R1, R0);

      if (y > 6 && y < 18 && d > 0.38 && d < 0.85 && (x === 39 || x === 52 || x === 59)) {
        rgb = ROOT;
      }
      setPx(x, y, applyCinchedBorder(x, y, rgb, [16, 10, 6]));
    }
  }
}

function drawWildCamp(tick) {
  const flicker = (tick % 3) - 1;
  for (let y = 0; y < CANVAS_H; y++) {
    for (let x = 0; x < CANVAS_W; x++) {
      let rgb =
        y < 29
          ? ditherPick(x, y, y / 29, [36, 32, 48], [88, 56, 46])
          : ditherPick(x, y, (y - 29) / 19, [58, 38, 22], [36, 26, 18]);

      if (y >= 15 && y <= 31 && (x < 24 || x > 72) && x % 4 < 2 && y >= 15 + ((x * 7) % 5)) {
        rgb = [66, 44, 24];
      }
      if (y >= 16 && y <= 32) {
        if (Math.abs(x - 30) <= (y - 16) * 0.7) rgb = x < 30 ? [106, 78, 48] : [166, 118, 66];
        if (y >= 18 && Math.abs(x - 66) <= (y - 18) * 0.72) rgb = x < 66 ? [166, 118, 66] : [106, 78, 48];
      }
      const smokeX = 48 + Math.round(Math.sin(y * 0.35 - tick * 0.5) * 2.2);
      if (y >= 7 && y <= 27 && Math.abs(x - smokeX) <= 3 - (27 - y) * 0.06) {
        rgb = ditherPick(x, y, 0.45, rgb, [128, 124, 118]);
      }
      const fd = Math.hypot((x - 48) * 0.85, (y - 33) * 1.2);
      if (fd < 12 + flicker) rgb = ditherPick(x, y, 1 - fd / (12 + flicker), rgb, [236, 108, 34]);
      if (y >= 26 + Math.abs(flicker) && y <= 35 && Math.abs(x - 48) <= (35 - y) * 0.55) {
        rgb = y > 30 ? [252, 222, 98] : [236, 108, 34];
      }
      setPx(x, y, applyCinchedBorder(x, y, rgb));
    }
  }
}

function drawMerchantTrain(tick) {
  const lampX = 67 + Math.round(Math.sin(tick * 0.4));
  const lampY = 23;
  for (let y = 0; y < CANVAS_H; y++) {
    for (let x = 0; x < CANVAS_W; x++) {
      let rgb = y < 34 ? [26, 30, 42] : [48, 36, 26];
      if (x >= 24 && x <= 62 && y >= 11 && y <= 27 && y >= 11 + Math.pow((x - 43) / 19, 2) * 8) {
        rgb =
          x === 33 || x === 43 || x === 53
            ? [148, 134, 102]
            : x > 50
              ? [224, 208, 166]
              : ditherPick(x, y, (x - 24) / 38, [148, 134, 102], [224, 208, 166]);
      }
      if (x >= 22 && x <= 64 && y >= 27 && y <= 33) rgb = y === 27 || y === 30 ? [102, 62, 32] : [56, 34, 18];
      for (const wx of [31, 55]) {
        const wd = Math.hypot(x - wx, y - 35);
        if (wd >= 3.2 && wd <= 5.2) rgb = [102, 62, 32];
        else if (wd < 3.2 && (x === wx || y === 35)) rgb = [56, 34, 18];
      }
      if ((x === 65 && y >= 16 && y <= 33) || (y === 16 && x >= 65 && x <= lampX)) rgb = [102, 62, 32];
      const ld = Math.hypot(x - lampX, y - lampY);
      if (ld < 13) rgb = ditherPick(x, y, (1 - ld / 13) * 0.72, rgb, [224, 148, 52]);
      if (Math.abs(x - lampX) <= 1 && Math.abs(y - lampY) <= 2) rgb = [252, 224, 112];
      setPx(x, y, applyCinchedBorder(x, y, rgb));
    }
  }
}

function drawOldGrowth(tick) {
  const shimmer = Math.sin(tick * 0.3) * 1.2;
  for (let y = 0; y < CANVAS_H; y++) {
    for (let x = 0; x < CANVAS_W; x++) {
      let rgb = y < 34 ? [14, 34, 20] : [26, 48, 26];
      const bd = Math.abs(x - (48 + (y - 20) * 0.12 + shimmer));
      if (bd < 9) rgb = ditherPick(x, y, (1 - bd / 9) * 0.7, rgb, [132, 208, 102]);
      const arch = 14 + Math.round(Math.sin(x * 0.2) * 3 - Math.abs(x - 48) * 0.12);
      if (y < arch) rgb = ditherPick(x, y, y / Math.max(1, arch), [14, 34, 20], [30, 78, 44]);
      const le = 28 + Math.round(Math.sin(y * 0.18) * 2) + (y > 32 ? (y - 32) * 0.6 : 0);
      const re = 68 - Math.round(Math.cos(y * 0.18) * 2) - (y > 32 ? (y - 32) * 0.6 : 0);
      if (x < le) rgb = x > le - 3 ? [110, 72, 38] : x % 4 === 0 ? [32, 18, 10] : [68, 42, 22];
      else if (x > re) rgb = x < re + 3 ? [110, 72, 38] : x % 4 === 0 ? [32, 18, 10] : [68, 42, 22];
      setPx(x, y, applyCinchedBorder(x, y, rgb));
    }
  }
}

function drawEnchantedCopse(tick) {
  const motes = [
    { x: 34, y: 18 + Math.round(Math.sin(tick * 0.45) * 2) },
    { x: 50, y: 24 + Math.round(Math.cos(tick * 0.35 + 1) * 2) },
    { x: 64, y: 16 + Math.round(Math.sin(tick * 0.4 + 2.1) * 2) },
    { x: 43, y: 32 + Math.round(Math.cos(tick * 0.5) * 1.5) },
  ];
  for (let y = 0; y < CANVAS_H; y++) {
    for (let x = 0; x < CANVAS_W; x++) {
      let rgb = ditherPick(x, y, y / CANVAS_H, [12, 24, 34], [20, 46, 52]);
      for (const tx of [20, 31, 61, 74]) {
        const w = tx === 31 || tx === 61 ? 2 : 3;
        if (x >= tx && x < tx + w) rgb = (y + tx) % 7 === 0 ? [12, 24, 34] : x === tx ? [208, 222, 224] : [122, 152, 160];
      }
      for (const m of motes) {
        const d = Math.hypot(x - m.x, y - m.y);
        if (d < 7) rgb = ditherPick(x, y, 1 - d / 7, rgb, [118, 226, 232]);
        if (d < 1.6) rgb = [238, 252, 250];
      }
      setPx(x, y, applyCinchedBorder(x, y, rgb, [8, 14, 18]));
    }
  }
}

function drawGreatCypress(tick) {
  for (let y = 0; y < CANVAS_H; y++) {
    for (let x = 0; x < CANVAS_W; x++) {
      let rgb = y < 36 ? ditherPick(x, y, y / 36, [94, 118, 112], [34, 46, 44]) : [22, 34, 32];
      const hw = 14 + (y > 24 ? (y - 24) * 0.85 : 0) + Math.sin(y * 0.25) * 1.4;
      const dx = Math.abs(x - 48);
      if (dx <= hw && y < 40) {
        const ridge = (x + Math.round(Math.sin(y * 0.2) * 2)) % 5;
        rgb = ridge === 0 ? [36, 26, 18] : ridge === 1 ? [118, 92, 66] : [78, 58, 40];
        if (y >= 24 && y <= 38 && dx < 7 - Math.max(0, 29 - y) * 0.9) rgb = [5, 5, 4];
      }
      if (y < 22 && dx > hw - 2 && dx < hw + 5 && ((x + (tick % 2)) % 3 === 0)) rgb = [76, 114, 78];
      setPx(x, y, applyCinchedBorder(x, y, rgb));
    }
  }
}

function drawBlightMire(tick) {
  for (let y = 0; y < CANVAS_H; y++) {
    for (let x = 0; x < CANVAS_W; x++) {
      let rgb = y < 22 ? [28, 36, 22] : [40, 34, 24];
      if (Math.hypot((x - 36) * 0.65, (y - 34) * 1.45) < 14 || Math.hypot((x - 62) * 0.72, (y - 31) * 1.5) < 12) {
        rgb = [6, 8, 6];
      }
      for (const vx of [35, 50, 63]) {
        const d = Math.abs(x - (vx + Math.round(Math.sin(y * 0.32 - tick * 0.55 + vx) * 2.5)));
        if (y >= 7 && y <= 33 && d <= 4) {
          rgb = ditherPick(x, y, (1 - d / 5) * (0.4 + (y / 33) * 0.55), rgb, y > 24 ? [168, 228, 62] : [78, 146, 34]);
        }
      }
      const b1 = tick % 6;
      const b2 = (tick + 3) % 6;
      if (Math.hypot(x - 35, y - 34) < (b1 < 3 ? b1 + 1 : 0) || Math.hypot(x - 62, y - 31) < (b2 < 3 ? b2 + 1 : 0)) {
        rgb = [174, 232, 68];
      }
      setPx(x, y, applyCinchedBorder(x, y, rgb, [10, 14, 8]));
    }
  }
}

function drawWispFen(tick) {
  const wisps = [
    { x: 30, y: 17 + Math.round(Math.sin(tick * 0.4) * 2) },
    { x: 49, y: 14 + Math.round(Math.cos(tick * 0.35 + 1.2) * 2) },
    { x: 67, y: 19 + Math.round(Math.sin(tick * 0.45 + 2.4) * 2) },
  ];
  for (let y = 0; y < CANVAS_H; y++) {
    for (let x = 0; x < CANVAS_W; x++) {
      let rgb = y < 27 ? [12, 20, 22] : [18, 32, 30];
      for (const w of wisps) {
        const d = Math.hypot(x - w.x, y - w.y);
        if (d < 8) rgb = ditherPick(x, y, 1 - d / 8, rgb, [92, 214, 188]);
        if (d < 1.8) rgb = [228, 250, 242];
        if (y >= 28) {
          const refY = 27 + (27 - w.y) * 0.8;
          const rx = w.x + Math.round(Math.sin(y * 0.9 + tick * 0.6) * 1.5);
          const rd = Math.hypot((x - rx) * 0.9, (y - refY) * 1.4);
          if (rd < 6) rgb = ditherPick(x, y, (1 - rd / 6) * 0.65, rgb, [92, 214, 188]);
        }
      }
      if ((x < 21 || x > 75) && x % 3 === 0 && y > 16 + ((x * 5) % 9)) rgb = [6, 10, 10];
      setPx(x, y, applyCinchedBorder(x, y, rgb, [6, 10, 10]));
    }
  }
}

const SCENE_DRAWERS = {
  city: drawCity,
  rune_gate: (p, s, t, sc) => drawRuneGate(p, s, t, sc.runeIndex ?? 0),
  plains: drawPlains,
  forest: drawForest,
  swamp: drawSwamp,
  warrens: (_p, _s, tick) => drawWarrens(tick),
  wild_camp: (_p, _s, tick) => drawWildCamp(tick),
  merchant_train: (_p, _s, tick) => drawMerchantTrain(tick),
  old_growth: (_p, _s, tick) => drawOldGrowth(tick),
  enchanted_copse: (_p, _s, tick) => drawEnchantedCopse(tick),
  great_cypress: (_p, _s, tick) => drawGreatCypress(tick),
  blight_mire: (_p, _s, tick) => drawBlightMire(tick),
  wisp_fen: (_p, _s, tick) => drawWispFen(tick),
};

function renderCanvas() {
  const scene = getViewportScene(state);
  const frame = getActiveFrame(state);
  const draw = SCENE_DRAWERS[scene.sceneId] ?? drawCity;
  draw(currentPan, frame?.stepCount ?? 0, ambientTick, scene);
  ctx.putImageData(frameImage, 0, 0);
}

function animateHorizonPan() {
  if (prefersReducedMotion.matches) {
    currentPan = targetPan;
    renderCanvas();
    return;
  }

  if (panAnimId !== null) window.cancelAnimationFrame(panAnimId);
  const startPan = currentPan;
  const delta = targetPan - startPan;
  const startTime = performance.now();
  const duration = 230;

  const step = (now) => {
    const t = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    currentPan = startPan + delta * eased;
    renderCanvas();
    if (t < 1) {
      panAnimId = window.requestAnimationFrame(step);
    } else {
      currentPan = targetPan;
      panAnimId = null;
      renderCanvas();
    }
  };
  panAnimId = window.requestAnimationFrame(step);
}

/* ==========================================================================
   Text Log, Active Map & Diegetic Menus
   ========================================================================== */

function flushActiveTypewriter() {
  if (!activeTypewriter) return;
  activeTypewriter.finish();
  activeTypewriter = null;
}

function scrollStageToBottom() {
  dom.stage.scrollTop = dom.stage.scrollHeight;
}

function triggerOneShot(el, className) {
  if (!el || prefersReducedMotion.matches) return;
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
  el.addEventListener('animationend', () => el.classList.remove(className), { once: true });
}

function trimLog() {
  while (dom.log.children.length > MAX_LOG_ENTRIES) {
    dom.log.firstElementChild.remove();
  }
}

function clearLog() {
  flushActiveTypewriter();
  dom.log.textContent = '';
}

function appendRule(label) {
  const rule = document.createElement('div');
  rule.className = 'log-rule';
  rule.textContent = label;
  dom.log.appendChild(rule);
  trimLog();
  scrollStageToBottom();
}

function appendLog({
  prefix = '>',
  segments = [],
  variant = 'normal',
  typewriter = true,
  shake = false,
}) {
  flushActiveTypewriter();

  const entry = document.createElement('p');
  entry.className = 'log-entry';
  if (variant !== 'normal') entry.classList.add(`log-entry--${variant}`);

  if (prefix) {
    const prefixEl = document.createElement('span');
    prefixEl.className = 'log-prefix';
    prefixEl.textContent = prefix;
    entry.appendChild(prefixEl);
  }

  const bodyEl = document.createElement('span');
  entry.appendChild(bodyEl);
  dom.log.appendChild(entry);
  trimLog();

  const normalized = segments.map((seg) =>
    typeof seg === 'string' ? { text: seg, className: '' } : seg
  );

  const renderImmediate = () => {
    bodyEl.textContent = '';
    for (const seg of normalized) {
      if (seg.className) {
        const span = document.createElement('span');
        span.className = seg.className;
        span.textContent = seg.text;
        bodyEl.appendChild(span);
      } else {
        bodyEl.appendChild(document.createTextNode(seg.text));
      }
    }
    entry.classList.remove('fx-typewriter');
    scrollStageToBottom();
  };

  if (!typewriter || prefersReducedMotion.matches || exploreOverlay !== 'log') {
    renderImmediate();
  } else {
    entry.classList.add('fx-typewriter');
    const nodes = normalized.map((seg) => {
      if (seg.className) {
        const span = document.createElement('span');
        span.className = seg.className;
        bodyEl.appendChild(span);
        return { el: span, fullText: seg.text, index: 0 };
      }
      const textNode = document.createTextNode('');
      bodyEl.appendChild(textNode);
      return { el: textNode, fullText: seg.text, index: 0 };
    });

    let segIdx = 0;
    let timerId = null;
    const finish = () => {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
      renderImmediate();
    };

    timerId = window.setInterval(() => {
      for (let step = 0; step < 2; step++) {
        while (segIdx < nodes.length && nodes[segIdx].index >= nodes[segIdx].fullText.length) {
          segIdx++;
        }
        if (segIdx >= nodes.length) {
          finish();
          activeTypewriter = null;
          return;
        }
        nodes[segIdx].index++;
        nodes[segIdx].el.textContent = nodes[segIdx].fullText.slice(0, nodes[segIdx].index);
      }
      scrollStageToBottom();
    }, TYPEWRITER_MS);

    activeTypewriter = { finish };
  }

  if (shake) triggerOneShot(entry, 'fx-shake');
  scrollStageToBottom();
}

function getPauseMenuItems() {
  const frame = getActiveFrame(state);
  const items = [{ id: 'resume', name: 'Resume', subtitle: 'Return to the trail' }];
  if (frame && frame.kind === 'poi') {
    const poi = getPoi(frame.poiId);
    items.push({
      id: 'retreat',
      name: frame.page > 1 ? 'Step Back' : `Leave ${poi.name}`,
      subtitle: frame.page > 1 ? 'Return to the prior passage' : 'Withdraw to open ground',
    });
  }
  items.push({
    id: 'recall',
    name: 'Recall to Haven',
    subtitle: 'Step back through the Rune Gate',
  });
  return items;
}

function renderMenuView() {
  dom.menuList.textContent = '';

  if (state.mode === 'city') {
    dom.menuTitle.textContent = 'HAVEN AVENUE';
    dom.menuSubtitle.textContent = 'Warm gables rise above the cobbles.';
    dom.menuNote.textContent = cityNote;

    CITY_LOCATIONS.forEach((loc, idx) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'menu-item';
      if (idx === state.cityCursor) btn.classList.add('is-selected');
      if (!loc.available) btn.classList.add('is-muted');

      const cur = document.createElement('span');
      cur.className = 'menu-cursor';
      cur.textContent = idx === state.cityCursor ? '▶' : '';

      const body = document.createElement('span');
      body.className = 'menu-item-body';
      const name = document.createElement('span');
      name.className = 'menu-item-name';
      name.textContent = loc.name.toUpperCase();
      const sub = document.createElement('span');
      sub.className = 'menu-item-sub';
      sub.textContent = loc.subtitle;
      body.append(name, sub);

      btn.append(cur, body);
      btn.addEventListener('click', () => {
        state = { ...state, cityCursor: idx };
        targetPan = idx * 22;
        animateHorizonPan();
        activateCitySelection();
      });
      li.appendChild(btn);
      dom.menuList.appendChild(li);
    });
    return;
  }

  if (state.mode === 'rune_gate') {
    dom.menuTitle.textContent = 'RUNE GATE';
    dom.menuSubtitle.textContent = 'Turn the stone wheel to attune a realm.';
    const selected = RUNE_DESTINATIONS[state.runeCursor] ?? RUNE_DESTINATIONS[0];
    dom.menuNote.textContent = `Press ACT to cross into ${selected.name}. Press BACK for Haven Avenue.`;

    RUNE_DESTINATIONS.forEach((biome, idx) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'menu-item';
      if (idx === state.runeCursor) btn.classList.add('is-selected');

      const cur = document.createElement('span');
      cur.className = 'menu-cursor';
      cur.textContent = idx === state.runeCursor ? '▶' : '';

      const swatch = document.createElement('span');
      swatch.className = 'menu-swatch';
      swatch.style.backgroundColor = biome.runeColor;

      const body = document.createElement('span');
      body.className = 'menu-item-body';
      const name = document.createElement('span');
      name.className = 'menu-item-name';
      name.textContent = biome.name.toUpperCase();
      body.appendChild(name);

      btn.append(cur, swatch, body);
      btn.addEventListener('click', () => {
        state = { ...state, runeCursor: idx };
        activateRuneDeployment();
      });
      li.appendChild(btn);
      dom.menuList.appendChild(li);
    });
    return;
  }

  // Expedition Pause Menu
  const frame = getActiveFrame(state);
  const items = getPauseMenuItems();
  if (pauseCursor >= items.length) pauseCursor = 0;

  dom.menuTitle.textContent = getFrameTitle(frame).toUpperCase();
  dom.menuSubtitle.textContent = 'Expedition options.';
  dom.menuNote.textContent = 'Press ACT to choose or BACK to return.';

  items.forEach((item, idx) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'menu-item';
    if (idx === pauseCursor) btn.classList.add('is-selected');

    const cur = document.createElement('span');
    cur.className = 'menu-cursor';
    cur.textContent = idx === pauseCursor ? '▶' : '';

    const body = document.createElement('span');
    body.className = 'menu-item-body';
    const name = document.createElement('span');
    name.className = 'menu-item-name';
    name.textContent = item.name.toUpperCase();
    const sub = document.createElement('span');
    sub.className = 'menu-item-sub';
    sub.textContent = item.subtitle;
    body.append(name, sub);

    btn.append(cur, body);
    btn.addEventListener('click', () => {
      pauseCursor = idx;
      activatePauseSelection();
    });
    li.appendChild(btn);
    dom.menuList.appendChild(li);
  });
}

function renderMapView() {
  const frame = getActiveFrame(state);
  if (!frame) return;

  const visitedSet = new Set(frame.visited);
  dom.mapTitle.textContent = getFrameTitle(frame).toUpperCase();
  dom.mapStatus.textContent = `${visitedSet.size} CHARTED`;

  dom.mapGrid.className = `map-grid ${frame.width > 6 ? 'map-grid--large' : 'map-grid--small'}`;
  dom.mapGrid.style.gridTemplateColumns = `repeat(${frame.width}, minmax(0, 1fr))`;
  dom.mapGrid.style.gridTemplateRows = `repeat(${frame.height}, minmax(0, 1fr))`;
  dom.mapGrid.textContent = '';

  const curTile = getCurrentTile(state);

  for (let y = 0; y < frame.height; y++) {
    for (let x = 0; x < frame.width; x++) {
      const tile = frame.grid[y][x];
      const cell = document.createElement('div');
      cell.className = 'map-cell';
      cell.setAttribute('role', 'gridcell');

      const isPlayer = x === frame.x && y === frame.y;
      const isVisited = visitedSet.has(tileKey(x, y));

      if (isPlayer) {
        cell.classList.add('map-cell--player');
        cell.textContent = FACING_ARROWS[frame.facing];
      } else if (isVisited) {
        cell.classList.add('map-cell--visited');
        let glyph = '·';
        let landmark = false;

        if (tile.feature === 'return_gate') {
          glyph = '❂';
          landmark = true;
        } else if (tile.feature === 'poi_deeper') {
          glyph = '▼';
          landmark = true;
        } else if (tile.feature === 'poi_exit') {
          glyph = '◁';
          landmark = true;
        } else if (frame.kind === 'overworld' && tile.poiId) {
          const poi = getPoi(tile.poiId);
          glyph = poi?.mapGlyph ?? '◆';
          landmark = true;
        }

        if (landmark) cell.classList.add('map-cell--landmark');
        cell.textContent = glyph;
      }

      dom.mapGrid.appendChild(cell);
    }
  }

  // Contextual legend line for whatever sits beneath the player's boots
  if (frame.kind === 'overworld' && curTile.poiId) {
    const poi = getPoi(curTile.poiId);
    dom.mapLegend.textContent =
      poi.kind === 'dungeon'
        ? `${poi.name} — press ACT to venture inside.`
        : `${poi.name} — press ACT to speak.`;
  } else if (curTile.feature === 'return_gate') {
    dom.mapLegend.textContent = 'Return Rune — press ACT to step back to Haven.';
  } else if (curTile.feature === 'poi_deeper') {
    const poi = getPoi(frame.poiId);
    const dir = poi?.depthStyle === 'ascent' ? 'climb higher' : 'venture deeper';
    dom.mapLegend.textContent = `Passage onward — press ACT to ${dir}.`;
  } else if (curTile.feature === 'poi_exit') {
    dom.mapLegend.textContent = 'Threshold — press ACT to withdraw.';
  } else {
    dom.mapLegend.textContent = 'Walk freely while charted. Tap MAP or BACK for the log.';
  }
}

function renderConsole({ transition = false } = {}) {
  const scene = getViewportScene(state);
  const frame = getActiveFrame(state);
  const facing = frame ? frame.facing : 'N';
  const dirLabel = DIRECTION_VECTORS[facing].label;

  dom.console.dataset.theme = scene.theme;
  dom.console.dataset.framing = scene.framing;
  dom.sceneTitle.textContent = `Neon Adventure — ${scene.title}`;
  dom.canvas.setAttribute('aria-label', scene.title);

  // Sync compass dial cleanly
  dom.compassDial.style.setProperty('--dial-angle', `${dialAngle}deg`);
  dom.compassLabel.textContent = `Facing ${dirLabel}`;
  for (const group of dom.cardinalGroups) {
    group.classList.toggle('is-active', group.dataset.cardinal === facing);
  }

  // Determine which middle-stage view is active
  const activeStageMode =
    state.mode === 'explore' ? exploreOverlay : 'menu';

  dom.stageFrame.dataset.stageMode = activeStageMode;
  dom.stage.hidden = activeStageMode !== 'log';
  dom.mapView.hidden = activeStageMode !== 'map';
  dom.menuView.hidden = activeStageMode !== 'menu' && activeStageMode !== 'pause';

  dom.btnMap.classList.toggle('is-toggled', state.mode === 'explore' && exploreOverlay === 'map');
  dom.btnMenu.classList.toggle('is-toggled', state.mode === 'explore' && exploreOverlay === 'pause');

  if (activeStageMode === 'map') {
    renderMapView();
  } else if (activeStageMode === 'menu' || activeStageMode === 'pause') {
    renderMenuView();
  } else {
    scrollStageToBottom();
  }

  renderCanvas();

  if (transition) {
    triggerOneShot(dom.ditherVeil, 'is-dissolving');
    triggerOneShot(dom.canvas, 'fx-tear');
  }
}

/* ==========================================================================
   Menu & Deployment Transitions
   ========================================================================== */

function syncCompassToFacing(facing) {
  const idx = ['N', 'E', 'S', 'W'].indexOf(facing);
  dialAngle = idx >= 0 ? -idx * 90 : 0;
  currentPan = idx >= 0 ? idx * PAN_PER_QUARTER : 0;
  targetPan = currentPan;
}

function activateCitySelection() {
  const loc = CITY_LOCATIONS[state.cityCursor];
  if (!loc) return;
  if (loc.id === 'rune_gate') {
    state = openRuneGate(state);
    renderConsole({ transition: true });
    return;
  }
  cityNote = loc.stubText;
  renderConsole();
}

function activateRuneDeployment() {
  const chosen = RUNE_DESTINATIONS[state.runeCursor] ?? RUNE_DESTINATIONS[0];
  const deployed = deployToBiome(state, chosen.id);
  state = deployed.state;
  exploreOverlay = 'log';
  lastStepIndex = -1;
  syncCompassToFacing(deployed.frame.facing);
  clearLog();

  renderConsole({ transition: true });
  appendRule(deployed.biome.name.toUpperCase());
  appendLog({
    prefix: '»',
    variant: 'biome',
    segments: [
      `${deployed.biome.arriveText} `,
      { text: deployed.biome.name, className: 'fx-highlight' },
      '. The return rune glows behind your boots.',
    ],
  });
}

function activatePauseSelection() {
  const items = getPauseMenuItems();
  const chosen = items[pauseCursor];
  if (!chosen) return;

  if (chosen.id === 'resume') {
    exploreOverlay = 'log';
    renderConsole();
    return;
  }

  if (chosen.id === 'retreat') {
    const res = retreatLayer(state);
    state = res.state;
    exploreOverlay = 'log';
    if (res.kind === 'retreat_poi') {
      syncCompassToFacing(res.toFrame.facing);
      renderConsole({ transition: true });
      appendRule(getFrameTitle(res.toFrame).toUpperCase());
      appendLog({
        prefix: '»',
        segments: [`You withdraw back into ${getFrameTitle(res.toFrame)}.`],
      });
    } else {
      cityNote = 'You return safely to Haven Avenue.';
      renderConsole({ transition: true });
    }
    return;
  }

  if (chosen.id === 'recall') {
    state = returnToCity(state);
    exploreOverlay = 'log';
    cityNote = 'The stone wheel stills behind you as you step back onto Haven Avenue.';
    targetPan = state.cityCursor * 22;
    currentPan = targetPan;
    syncCompassToFacing('N');
    renderConsole({ transition: true });
  }
}

/* ==========================================================================
   Explore Mode Actions
   ========================================================================== */

function handleExploreForward() {
  const result = moveForward(state);
  state = result.state;

  if (result.blocked) {
    renderConsole();
    triggerOneShot(dom.flashVeil, 'is-flashing');
    triggerOneShot(dom.screen, 'fx-shake');
    appendLog({
      prefix: '!',
      variant: 'blocked',
      typewriter: false,
      shake: true,
      segments: [
        { text: 'BOUNDARY', className: 'fx-danger-badge' },
        ` The ${result.directionLabel.toLowerCase()} edge bars further travel.`,
      ],
    });
    return;
  }

  const sceneChanged = Boolean(result.poiEntered || result.poiLeft);
  renderConsole({ transition: sceneChanged });

  const frame = getActiveFrame(state);
  const biome = getBiome(frame.biomeId);

  if (result.poiEntered) {
    const poi = result.poiEntered;
    const actionCue =
      poi.kind === 'dungeon'
        ? ' Press ACT to venture inside.'
        : ' Press ACT to draw closer.';
    const segments = [
      `${poi.enterText} `,
      { text: poi.name.toUpperCase(), className: 'fx-badge' },
      `.${actionCue}`,
    ];
    if (poi.eerieWord) {
      segments.push(' The air feels ', { text: poi.eerieWord, className: 'fx-tremor' }, '.');
    }
    appendLog({ prefix: '»', variant: 'poi', segments });
    return;
  }

  if (result.poiLeft) {
    appendLog({
      prefix: '>',
      segments: [
        `You leave ${result.poiLeft.name} behind and step back into the open ${biome.name.toLowerCase()}.`,
      ],
    });
    return;
  }

  if (result.featureHit === 'return_gate') {
    appendLog({
      prefix: '»',
      variant: 'poi',
      segments: [
        'Carved stones hum softly around the ',
        { text: 'RETURN RUNE', className: 'fx-badge' },
        '. Press ACT to return to Haven.',
      ],
    });
    return;
  }

  if (result.featureHit === 'poi_deeper') {
    const poi = getPoi(frame.poiId);
    const verb = poi?.depthStyle === 'ascent' ? 'climbs upward' : 'winds deeper';
    appendLog({
      prefix: '»',
      variant: 'poi',
      segments: [
        `A narrow passage ${verb}. Press `,
        { text: 'ACT', className: 'fx-badge' },
        ' to press onward.',
      ],
    });
    return;
  }

  if (result.featureHit === 'poi_exit') {
    appendLog({
      prefix: '»',
      segments: [
        'You stand at the entry threshold. Press ',
        { text: 'ACT', className: 'fx-ink-badge' },
        ' to withdraw.',
      ],
    });
    return;
  }

  // Calm routine prose
  const lines =
    frame.kind === 'poi'
      ? getPoi(frame.poiId)?.stepLines ?? biome.stepLines
      : biome.stepLines;
  let lineIdx = (result.tile.flavorIndex + frame.stepCount) % lines.length;
  if (lineIdx === lastStepIndex && lines.length > 1) {
    lineIdx = (lineIdx + 1) % lines.length;
  }
  lastStepIndex = lineIdx;

  appendLog({
    prefix: '>',
    segments: [lines[lineIdx]],
  });
}

function handleExploreTurn(turnFn, dialDelta, panDelta) {
  const result = turnFn(state);
  state = result.state;
  dialAngle += dialDelta;
  targetPan += panDelta;

  const scene = getViewportScene(state);
  renderConsole();
  if (scene.framing === 'panoramic') {
    animateHorizonPan();
  } else {
    currentPan = targetPan;
  }
}

function handleExploreConfirm() {
  const transition = enterPoiOrDeeper(state);
  if (transition) {
    if (transition.kind === 'enter_poi') {
      state = transition.state;
      syncCompassToFacing(transition.frame.facing);
      renderConsole({ transition: true });
      appendRule(getFrameTitle(transition.frame).toUpperCase());
      appendLog({
        prefix: '»',
        variant: 'poi',
        segments: [transition.poi.interiorIntro],
      });
      return;
    }

    if (transition.kind === 'go_deeper') {
      state = transition.state;
      syncCompassToFacing(transition.frame.facing);
      renderConsole({ transition: true });
      appendRule(getFrameTitle(transition.frame).toUpperCase());
      const verb = transition.poi.depthStyle === 'ascent' ? 'climb higher' : 'press deeper';
      appendLog({
        prefix: '»',
        variant: 'poi',
        segments: [`You ${verb} into ${getFrameTitle(transition.frame)}.`],
      });
      return;
    }

    if (transition.kind === 'retreat_poi') {
      state = transition.state;
      syncCompassToFacing(transition.toFrame.facing);
      renderConsole({ transition: true });
      appendRule(getFrameTitle(transition.toFrame).toUpperCase());
      appendLog({
        prefix: '»',
        segments: [`You emerge back into ${getFrameTitle(transition.toFrame)}.`],
      });
      return;
    }

    if (transition.kind === 'visit_vignette') {
      appendLog({
        prefix: '◆',
        variant: 'poi',
        segments: [
          { text: transition.poi.name.toUpperCase(), className: 'fx-badge' },
          ` ${transition.poi.visitText}`,
        ],
      });
      return;
    }

    if (transition.kind === 'return_city') {
      state = transition.state;
      exploreOverlay = 'log';
      cityNote = 'The Rune Gate cools behind you. Welcome back to Haven Avenue.';
      syncCompassToFacing('N');
      targetPan = state.cityCursor * 22;
      currentPan = targetPan;
      renderConsole({ transition: true });
      return;
    }
  }

  observe();
}

function observe() {
  const info = inspectSurroundings(state);
  if (!info) return;
  const tagClass =
    info.aheadStatus === 'wall'
      ? 'fx-danger-badge'
      : info.aheadStatus === 'poi'
        ? 'fx-badge'
        : 'fx-ink-badge';

  appendLog({
    prefix: '◆',
    segments: [
      { text: info.hereLabel.toUpperCase(), className: tagClass },
      ` ${info.summary}`,
    ],
  });
}

/* ==========================================================================
   Unified Action Router (D-Pad Doubles Cleanly for Menus & Walking)
   ========================================================================== */

// M1 feedback stays inside the viewer and never changes the player's location.
let noteTimer;
function showDeckNote(message) {
  dom.deckNote.textContent = message;
  dom.deckNote.hidden = false;
  noteTimer = window.setTimeout(() => { dom.deckNote.hidden = true; }, 3200);
}

const reserved = {
  self: 'The nameplate is still blank.',
  pack: 'Your pack is empty.',
  use: 'Nothing ready to use.',
};

function dispatchAction(action, { fromKeyboard = false } = {}) {
  if (fromKeyboard) {
    const btn = dom.buttons.find((el) => el.dataset.action === action);
    if (btn) {
      btn.classList.add('is-pressed');
      window.setTimeout(() => btn.classList.remove('is-pressed'), 120);
    }
  }

  window.clearTimeout(noteTimer);
  dom.deckNote.hidden = true;
  if (reserved[action]) return showDeckNote(reserved[action]);
  if (action === 'look') {
    if (state.mode === 'explore' && exploreOverlay === 'log') return observe();
    if (state.mode === 'explore' && exploreOverlay === 'map') {
      return showDeckNote(inspectSurroundings(state).summary);
    }
    return showDeckNote(dom.menuSubtitle.textContent);
  }

  // 1. Hub City Avenue
  if (state.mode === 'city') {
    if (action === 'forward' || action === 'turn-left') {
      state = moveCityCursor(state, -1);
      targetPan = state.cityCursor * 22;
      renderConsole();
      animateHorizonPan();
    } else if (action === 'turn-180' || action === 'turn-right') {
      state = moveCityCursor(state, 1);
      targetPan = state.cityCursor * 22;
      renderConsole();
      animateHorizonPan();
    } else if (action === 'confirm') {
      activateCitySelection();
    } else if (action === 'map') {
      cityNote = 'No wild chart is open while standing on Haven Avenue.';
      renderConsole();
    } else if (action === 'menu' || action === 'back') {
      cityNote = 'Choose the Rune Gate to dial a realm beyond the walls.';
      renderConsole();
    }
    return;
  }

  // 2. Rune Gate Dialer
  if (state.mode === 'rune_gate') {
    if (action === 'forward' || action === 'turn-left') {
      state = moveRuneCursor(state, -1);
      renderConsole();
    } else if (action === 'turn-180' || action === 'turn-right') {
      state = moveRuneCursor(state, 1);
      renderConsole();
    } else if (action === 'confirm') {
      activateRuneDeployment();
    } else if (action === 'back' || action === 'menu') {
      state = returnToCity(state);
      cityNote = 'You step away from the humming stone wheel.';
      targetPan = state.cityCursor * 22;
      currentPan = targetPan;
      renderConsole({ transition: true });
    }
    return;
  }

  // 3. Expedition Pause Menu Overlay
  if (exploreOverlay === 'pause') {
    const items = getPauseMenuItems();
    if (action === 'forward' || action === 'turn-left') {
      pauseCursor = (pauseCursor - 1 + items.length) % items.length;
      renderConsole();
    } else if (action === 'turn-180' || action === 'turn-right') {
      pauseCursor = (pauseCursor + 1) % items.length;
      renderConsole();
    } else if (action === 'confirm') {
      activatePauseSelection();
    } else if (action === 'back' || action === 'menu') {
      exploreOverlay = 'log';
      renderConsole();
    } else if (action === 'map') {
      exploreOverlay = 'map';
      renderConsole();
    }
    return;
  }

  // 4. Explore Mode (Active Log OR Active Fog-of-War Map!)
  if (action === 'forward') {
    handleExploreForward();
  } else if (action === 'turn-left') {
    handleExploreTurn(turnLeft, 90, -PAN_PER_QUARTER);
  } else if (action === 'turn-right') {
    handleExploreTurn(turnRight, -90, PAN_PER_QUARTER);
  } else if (action === 'turn-180') {
    handleExploreTurn(turn180, -180, PAN_PER_QUARTER * 2);
  } else if (action === 'confirm') {
    handleExploreConfirm();
  } else if (action === 'map') {
    exploreOverlay = exploreOverlay === 'map' ? 'log' : 'map';
    renderConsole();
  } else if (action === 'menu') {
    pauseCursor = 0;
    exploreOverlay = 'pause';
    renderConsole();
  } else if (action === 'back') {
    if (exploreOverlay === 'map') {
      exploreOverlay = 'log';
      renderConsole();
    }
  }
}

function bindInputs() {
  for (const btn of dom.buttons) {
    btn.addEventListener('click', () => {
      dispatchAction(btn.dataset.action);
    });
  }

  const keyMap = {
    ArrowUp: 'forward',
    w: 'forward',
    ArrowLeft: 'turn-left',
    a: 'turn-left',
    ArrowRight: 'turn-right',
    d: 'turn-right',
    ArrowDown: 'turn-180',
    s: 'turn-180',
    Enter: 'confirm',
    ' ': 'confirm',
    Escape: 'back',
    Backspace: 'back',
    x: 'look',
    y: 'use',
    i: 'pack',
    c: 'self',
    p: 'menu',
    m: 'map',
  };

  window.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const action = keyMap[event.key] ?? keyMap[event.key.toLowerCase()];
    if (!action) return;
    event.preventDefault();
    dispatchAction(action, { fromKeyboard: true });
  });
}

function startAmbientLoop() {
  if (prefersReducedMotion.matches) return;
  window.setInterval(() => {
    ambientTick++;
    if (panAnimId === null) {
      renderCanvas();
    }
  }, AMBIENT_TICK_MS);
}

function boot() {
  renderConsole();
  bindInputs();
  startAmbientLoop();
}

boot();
