/**
 * Neon Adventure — Console UI Controller & Low-Res Vista Renderer (v0.2)
 * Wires tactile 1-bit buttons & keyboard controls to headless engine.js,
 * renders Bayer-dithered panoramic biomes & cinched-in POIs on a 96x48 pixel canvas,
 * pans outdoor horizons silently with the compass, and paces narrative text juice.
 */

import {
  createInitialState,
  DIRECTION_VECTORS,
  getCurrentBiome,
  getViewportScene,
  inspectSurroundings,
  moveForward,
  turn180,
  turnLeft,
  turnRight,
} from './engine.js';

const MAX_LOG_ENTRIES = 60;
const TYPEWRITER_MS = 14;
const CANVAS_W = 96;
const CANVAS_H = 48;
const PAN_PER_QUARTER = 36;
const AMBIENT_TICK_MS = 220;

// 4x4 Ordered Bayer Dither Matrix (late-80s pixel blending, zero blurry gradients)
const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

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
  stage: document.getElementById('stage'),
  log: document.getElementById('log'),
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

/**
 * Wraps screen X into a 144-pixel 360° panoramic world coordinate.
 */
function wrapAngle(x, pan) {
  return (((x + pan) % 144) + 144) % 144;
}

/**
 * Cinched-in perimeter framing for POIs (encloses the canvas edges in dark dither).
 */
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
   Panoramic Master Biome Renderers (Plains, Forest, Swamps)
   ========================================================================== */

function drawPlains(pan, stepPhase, tick) {
  const SKY_TOP = [58, 132, 212];
  const SKY_MID = [108, 178, 232];
  const SKY_LOW = [184, 224, 240];
  const CLOUD_SHADE = [194, 212, 224];
  const CLOUD_BRIGHT = [245, 247, 240];
  const HILL_FAR = [126, 178, 72];
  const HILL_GOLD = [214, 198, 78];
  const GRASS_LIGHT = [156, 214, 72];
  const GRASS_SPRING = [84, 186, 68];
  const GRASS_DEEP = [44, 128, 52];
  const GRASS_DARK = [24, 76, 36];
  const FLOWER_SUN = [248, 224, 88];

  const cloudShift = pan * 0.45 + tick * 0.35;

  for (let y = 0; y < CANVAS_H; y++) {
    for (let x = 0; x < CANVAS_W; x++) {
      const wx = wrapAngle(x, pan);
      const rad = (wx / 144) * Math.PI * 2;
      const horizon = 20 + Math.round(Math.sin(rad * 2) * 2.2 + Math.cos(rad * 3 + 0.8) * 1.3);

      let rgb;
      if (y < horizon) {
        // Layered blue sky with Bayer-dithered gradient
        const skyT = y / Math.max(1, horizon);
        rgb =
          skyT < 0.55
            ? ditherPick(x, y, skyT / 0.55, SKY_TOP, SKY_MID)
            : ditherPick(x, y, (skyT - 0.55) / 0.45, SKY_MID, SKY_LOW);

        // Soft horizontal cloud strips
        const cx = wrapAngle(x, cloudShift);
        const cRad = (cx / 144) * Math.PI * 2;
        const band1 = Math.sin(cRad * 2) + Math.cos(cRad * 5) * 0.4;
        const band2 = Math.cos(cRad * 3 + 1.4);
        if (y >= 4 && y <= 8 && band1 > 0.25) {
          rgb = y <= 6 ? CLOUD_BRIGHT : ditherPick(x, y, 0.55, CLOUD_BRIGHT, CLOUD_SHADE);
        } else if (y >= 11 && y <= 14 && band2 > 0.35) {
          rgb = y <= 12 ? CLOUD_BRIGHT : ditherPick(x, y, 0.6, CLOUD_SHADE, SKY_LOW);
        }
      } else {
        const dy = y - horizon;
        const groundT = dy / Math.max(1, CANVAS_H - horizon);
        const wave = Math.sin(rad * 3 + dy * 0.28 + stepPhase * 0.7);

        if (dy < 3) {
          rgb = wave > 0.1 ? HILL_GOLD : HILL_FAR;
        } else if (groundT < 0.42) {
          const t = (groundT - 0.1) / 0.32;
          rgb = ditherPick(x, y, t + wave * 0.15, HILL_GOLD, GRASS_LIGHT);
        } else if (groundT < 0.74) {
          const t = (groundT - 0.42) / 0.32;
          rgb = ditherPick(x, y, t, GRASS_SPRING, GRASS_DEEP);
        } else {
          const t = (groundT - 0.74) / 0.26;
          rgb = ditherPick(x, y, t, GRASS_DEEP, GRASS_DARK);
        }

        // Foreground sunlit grass tufts & wildflower specks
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
  const SKY_TOP = [72, 146, 214];
  const SKY_LOW = [152, 206, 236];
  const CANOPY_TIP = [108, 194, 88];
  const LEAF_MID = [48, 134, 64];
  const LEAF_DEEP = [22, 82, 44];
  const LEAF_SHADOW = [11, 42, 24];
  const BARK_LIGHT = [138, 92, 52];
  const BARK_DARK = [74, 44, 22];
  const FLOOR_MOSS = [42, 102, 48];
  const FLOOR_LOAM = [56, 36, 20];
  const FLOOR_DARK = [14, 26, 16];
  const SUN_MOTE = [184, 238, 118];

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
        // Layered deep forest greens with sunlit upper boughs
        const layerT = (y - canopyTop) / Math.max(1, groundLine - canopyTop);
        const foliageWave = Math.sin(rad * 6 + y * 0.4) * 0.25;
        if (layerT < 0.28) {
          rgb = ditherPick(x, y, layerT / 0.28 + foliageWave, CANOPY_TIP, LEAF_MID);
        } else if (layerT < 0.65) {
          rgb = ditherPick(x, y, (layerT - 0.28) / 0.37 + foliageWave, LEAF_MID, LEAF_DEEP);
        } else {
          rgb = ditherPick(x, y, (layerT - 0.65) / 0.35, LEAF_DEEP, LEAF_SHADOW);
        }

        // Nutty wood-brown tree trunks anchored to panoramic angle
        const trunkSlot = ((wx + 9) % 24);
        const midTrunk = ((wx + 17) % 18);
        if (y > canopyTop + 4 && trunkSlot >= 10 && trunkSlot <= 13) {
          rgb = trunkSlot === 11 ? BARK_LIGHT : BARK_DARK;
        } else if (y > canopyTop + 7 && midTrunk >= 7 && midTrunk <= 8) {
          rgb = BARK_DARK;
        }

        // Dappled shifting sun specks in the leaves
        if (hash2d(Math.floor(wx), y + (tick % 2)) > 0.988 && layerT < 0.55) {
          rgb = SUN_MOTE;
        }
      } else {
        const dy = y - groundLine;
        const floorT = dy / Math.max(1, CANVAS_H - groundLine);
        const dapple = Math.sin(rad * 5 + dy * 0.35 + stepPhase * 0.9);
        if (dapple > 0.55 && floorT < 0.65) {
          rgb = ditherPick(x, y, floorT, CANOPY_TIP, FLOOR_MOSS);
        } else if (floorT < 0.55) {
          rgb = ditherPick(x, y, floorT / 0.55, FLOOR_MOSS, FLOOR_LOAM);
        } else {
          rgb = ditherPick(x, y, (floorT - 0.55) / 0.45, FLOOR_LOAM, FLOOR_DARK);
        }
      }

      setPx(x, y, rgb);
    }
  }
}

function drawSwamp(pan, stepPhase, tick) {
  const SKY_TOP = [52, 66, 82];
  const SKY_MIST = [122, 146, 140];
  const MIST_PALE = [174, 194, 184];
  const TREE_DARK = [26, 24, 22];
  const TREE_BARK = [58, 46, 36];
  const MOSS_HANG = [72, 102, 74];
  const WATER_DARK = [20, 30, 26];
  const WATER_MUD = [46, 56, 36];
  const WATER_REFLECT = [94, 124, 124];
  const WATER_GLINT = [184, 224, 212];

  const mistShift = pan * 0.4 + tick * 0.28;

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

        // Gnarled cypress silhouettes + hanging moss drapery
        const treeMod = ((wx + 6) % 28);
        const crown = Math.abs(treeMod - 14);
        if (y >= 6 && y <= 14 && crown < 8 - Math.abs(y - 10) * 0.7) {
          rgb = y > 11 ? MOSS_HANG : TREE_DARK;
        }
        // Hanging moss threads
        if (y > 13 && y < 21 && (treeMod === 9 || treeMod === 18) && ((y + Math.floor(wx)) % 2 === 0)) {
          rgb = MOSS_HANG;
        }
        // Flared trunk base
        const flare = y > 19 ? 2 : 1;
        if (y >= 12 && Math.abs(treeMod - 14) <= flare) {
          rgb = treeMod === 14 ? TREE_BARK : TREE_DARK;
        }
      } else {
        // Muddy olive peat water with pale sky reflections & ripples
        const dy = y - treeline;
        const waterT = dy / Math.max(1, CANVAS_H - treeline);
        const ripple = Math.sin(rad * 4 + dy * 0.9 + tick * 0.4 + stepPhase);
        if (ripple > 0.68) {
          rgb = ditherPick(x, y, waterT, WATER_REFLECT, WATER_MUD);
        } else {
          rgb = ditherPick(x, y, waterT, WATER_MUD, WATER_DARK);
        }

        // Occasional pale horizontal water glints
        if (dy > 2 && dy % 5 === 0 && hash2d(Math.floor(wx * 0.35), y + Math.floor(tick * 0.5)) > 0.92) {
          rgb = WATER_GLINT;
        }

        // Foreground marsh reeds
        const reedSlot = ((wx + stepPhase * 5) % 19);
        if (dy > 9 && (reedSlot === 2 || reedSlot === 3) && y > CANVAS_H - 12 + (reedSlot === 3 ? 3 : 0)) {
          rgb = TREE_DARK;
        }
      }

      // Low drifting mist ribbon right along the water horizon
      const mx = wrapAngle(x, mistShift);
      if (y >= 22 && y <= 26 && Math.sin((mx / 144) * Math.PI * 6) > 0.15) {
        rgb = ditherPick(x, y, 0.35, rgb, MIST_PALE);
      }

      setPx(x, y, rgb);
    }
  }
}

/* ==========================================================================
   Cinched-In POI Renderers (Receding Interiors & Canned Vignettes)
   ========================================================================== */

function drawWarrens(tick) {
  // Receding earthen tunnel: light brown outer rim stepping darker into a black maw dead center
  const RING_0 = [196, 148, 92];
  const RING_1 = [142, 94, 52];
  const RING_2 = [86, 52, 26];
  const RING_3 = [38, 20, 10];
  const MAW = [4, 2, 2];
  const ROOT = [110, 74, 40];

  const cx = CANVAS_W * 0.5;
  const cy = CANVAS_H * 0.54;
  const pulse = Math.sin(tick * 0.25) * 0.02;

  for (let y = 0; y < CANVAS_H; y++) {
    for (let x = 0; x < CANVAS_W; x++) {
      const dx = (x - cx) / 36;
      const dy = (y - cy) / 21;
      const warp = Math.sin(Math.atan2(dy, dx) * 5) * 0.04;
      const d = Math.hypot(dx, dy) + warp + pulse;

      let rgb;
      if (d < 0.3) {
        rgb = MAW;
      } else if (d < 0.52) {
        rgb = ditherPick(x, y, (d - 0.3) / 0.22, MAW, RING_3);
      } else if (d < 0.76) {
        rgb = ditherPick(x, y, (d - 0.52) / 0.24, RING_3, RING_2);
      } else if (d < 1.02) {
        rgb = ditherPick(x, y, (d - 0.76) / 0.26, RING_2, RING_1);
      } else {
        rgb = ditherPick(x, y, Math.min(1, (d - 1.02) / 0.32), RING_1, RING_0);
      }

      // Tiny hanging earthen roots near top lip of the maw
      if (y > 6 && y < 18 && d > 0.38 && d < 0.85 && (x === 39 || x === 52 || x === 59)) {
        rgb = ROOT;
      }

      setPx(x, y, applyCinchedBorder(x, y, rgb, [16, 10, 6]));
    }
  }
}

function drawWildCamp(tick) {
  const SKY_DUSK = [34, 30, 48];
  const SKY_HORIZON = [84, 52, 46];
  const GROUND = [36, 26, 18];
  const WOOD = [64, 42, 24];
  const TENT_DARK = [106, 78, 48];
  const TENT_LIT = [166, 118, 66];
  const FIRE_CORE = [255, 224, 92];
  const FIRE_OUTER = [242, 102, 28];
  const SMOKE = [126, 122, 118];

  const flicker = (tick % 3) - 1;

  for (let y = 0; y < CANVAS_H; y++) {
    for (let x = 0; x < CANVAS_W; x++) {
      let rgb =
        y < 29
          ? ditherPick(x, y, y / 29, SKY_DUSK, SKY_HORIZON)
          : ditherPick(x, y, (y - 29) / 19, [58, 38, 22], GROUND);

      // Palisade stakes flanking the camp
      if (y >= 15 && y <= 31 && (x < 24 || x > 72) && x % 4 < 2) {
        const tip = 15 + ((x * 7) % 5);
        if (y >= tip) rgb = WOOD;
      }

      // Left & right ragged tent triangles
      if (y >= 16 && y <= 32) {
        const lx = Math.abs(x - 30);
        if (lx <= (y - 16) * 0.7) rgb = x < 30 ? TENT_DARK : TENT_LIT;
        const rx = Math.abs(x - 66);
        if (rx <= (y - 18) * 0.72 && y >= 18) rgb = x < 66 ? TENT_LIT : TENT_DARK;
      }

      // Rising campfire smoke plume
      const smokeX = 48 + Math.round(Math.sin(y * 0.35 - tick * 0.5) * 2.2);
      if (y >= 7 && y <= 27 && Math.abs(x - smokeX) <= 3 - (27 - y) * 0.06) {
        rgb = ditherPick(x, y, 0.45, rgb, SMOKE);
      }

      // Crackling campfire glow & flame tongue
      const fireDist = Math.hypot((x - 48) * 0.85, (y - 33) * 1.2);
      if (fireDist < 12 + flicker) {
        rgb = ditherPick(x, y, 1 - fireDist / (12 + flicker), rgb, FIRE_OUTER);
      }
      if (y >= 26 + Math.abs(flicker) && y <= 35 && Math.abs(x - 48) <= (35 - y) * 0.55) {
        rgb = y > 30 ? FIRE_CORE : FIRE_OUTER;
      }

      setPx(x, y, applyCinchedBorder(x, y, rgb));
    }
  }
}

function drawMerchantTrain(tick) {
  const NIGHT = [22, 26, 38];
  const TRAIL = [44, 34, 24];
  const CANVAS_SHADE = [148, 134, 102];
  const CANVAS_BRIGHT = [224, 208, 166];
  const TIMBER = [102, 62, 32];
  const TIMBER_DARK = [56, 34, 18];
  const LANTERN = [255, 224, 104];
  const WARM_GLOW = [226, 144, 46];

  const sway = Math.round(Math.sin(tick * 0.4));
  const lampX = 67 + sway;
  const lampY = 23;

  for (let y = 0; y < CANVAS_H; y++) {
    for (let x = 0; x < CANVAS_W; x++) {
      let rgb = y < 34 ? NIGHT : TRAIL;

      // Covered wagon arched canvas canopy
      if (x >= 24 && x <= 62 && y >= 11 && y <= 27) {
        const arch = Math.pow((x - 43) / 19, 2) * 8;
        if (y >= 11 + arch) {
          rgb = x > 50 ? CANVAS_BRIGHT : ditherPick(x, y, (x - 24) / 38, CANVAS_SHADE, CANVAS_BRIGHT);
          if (x === 33 || x === 43 || x === 53) rgb = CANVAS_SHADE; // canvas ribs
        }
      }

      // Wagon wooden bed
      if (x >= 22 && x <= 64 && y >= 27 && y <= 33) {
        rgb = y === 27 || y === 30 ? TIMBER : TIMBER_DARK;
      }

      // Spoked wagon wheels
      for (const wx of [31, 55]) {
        const wd = Math.hypot(x - wx, y - 35);
        if (wd >= 3.2 && wd <= 5.2) rgb = TIMBER;
        else if (wd < 3.2 && (x === wx || y === 35)) rgb = TIMBER_DARK;
      }

      // Lantern pole & warm hanging lantern glow
      if (x === 65 && y >= 16 && y <= 33) rgb = TIMBER;
      if (y === 16 && x >= 65 && x <= lampX) rgb = TIMBER;

      const ld = Math.hypot(x - lampX, y - lampY);
      if (ld < 13) {
        rgb = ditherPick(x, y, (1 - ld / 13) * 0.72, rgb, WARM_GLOW);
      }
      if (Math.abs(x - lampX) <= 1 && Math.abs(y - lampY) <= 2) {
        rgb = LANTERN;
      }

      setPx(x, y, applyCinchedBorder(x, y, rgb));
    }
  }
}

function drawOldGrowth(tick) {
  const BARK_DARK = [32, 18, 10];
  const BARK_MID = [68, 42, 22];
  const BARK_LIT = [108, 70, 38];
  const CANOPY_DARK = [12, 34, 20];
  const CANOPY_MID = [28, 78, 42];
  const SHAFT = [132, 212, 102];
  const FLOOR = [24, 48, 26];

  const shimmer = Math.sin(tick * 0.3) * 1.2;

  for (let y = 0; y < CANVAS_H; y++) {
    for (let x = 0; x < CANVAS_W; x++) {
      let rgb = y < 34 ? CANOPY_DARK : FLOOR;

      // Narrow emerald light shaft cutting down center clearing
      const beamCenter = 48 + (y - 20) * 0.12 + shimmer;
      const beamDist = Math.abs(x - beamCenter);
      if (beamDist < 9) {
        rgb = ditherPick(x, y, (1 - beamDist / 9) * 0.7, rgb, SHAFT);
      }

      // Heavy overhead tangled canopy closing down from the top
      const arch = 14 + Math.round(Math.sin(x * 0.2) * 3 - Math.abs(x - 48) * 0.12);
      if (y < arch) {
        rgb = ditherPick(x, y, y / Math.max(1, arch), CANOPY_DARK, CANOPY_MID);
      }

      // Colossal ancient tree trunks framing both left & right sides
      const leftEdge = 28 + Math.round(Math.sin(y * 0.18) * 2) + (y > 32 ? (y - 32) * 0.6 : 0);
      const rightEdge = 68 - Math.round(Math.cos(y * 0.18) * 2) - (y > 32 ? (y - 32) * 0.6 : 0);
      if (x < leftEdge) {
        rgb = x > leftEdge - 3 ? BARK_LIT : (x % 4 === 0 ? BARK_DARK : BARK_MID);
      } else if (x > rightEdge) {
        rgb = x < rightEdge + 3 ? BARK_LIT : (x % 4 === 0 ? BARK_DARK : BARK_MID);
      }

      setPx(x, y, applyCinchedBorder(x, y, rgb));
    }
  }
}

function drawEnchantedCopse(tick) {
  const BG_TOP = [10, 24, 34];
  const BG_LOW = [18, 46, 52];
  const BIRCH_WHITE = [204, 224, 228];
  const BIRCH_SHADE = [118, 152, 162];
  const SPIRIT_GLOW = [82, 242, 255];
  const SPIRIT_CORE = [235, 255, 255];

  const motes = [
    { x: 34, y: 18 + Math.round(Math.sin(tick * 0.45) * 2) },
    { x: 50, y: 24 + Math.round(Math.cos(tick * 0.35 + 1) * 2) },
    { x: 64, y: 16 + Math.round(Math.sin(tick * 0.4 + 2.1) * 2) },
    { x: 43, y: 32 + Math.round(Math.cos(tick * 0.5) * 1.5) },
  ];

  for (let y = 0; y < CANVAS_H; y++) {
    for (let x = 0; x < CANVAS_W; x++) {
      let rgb = ditherPick(x, y, y / CANVAS_H, BG_TOP, BG_LOW);

      // Pale silver-barked slender trunks
      for (const tx of [20, 31, 61, 74]) {
        const w = tx === 31 || tx === 61 ? 2 : 3;
        if (x >= tx && x < tx + w) {
          rgb = x === tx ? BIRCH_WHITE : BIRCH_SHADE;
          if ((y + tx) % 7 === 0) rgb = BG_TOP; // dark birch bark striations
        }
      }

      // Hovering spectral spirit motes
      for (const m of motes) {
        const d = Math.hypot(x - m.x, y - m.y);
        if (d < 7) {
          rgb = ditherPick(x, y, 1 - d / 7, rgb, SPIRIT_GLOW);
        }
        if (d < 1.6) rgb = SPIRIT_CORE;
      }

      setPx(x, y, applyCinchedBorder(x, y, rgb, [6, 12, 16]));
    }
  }
}

function drawGreatCypress(tick) {
  const MIST_TOP = [92, 118, 114];
  const MIST_DARK = [32, 46, 44];
  const BARK_LIGHT = [118, 92, 66];
  const BARK_MID = [78, 58, 40];
  const BARK_DARK = [36, 26, 18];
  const MOSS = [76, 114, 78];
  const HOLLOW = [5, 5, 4];
  const WATER = [22, 34, 32];

  for (let y = 0; y < CANVAS_H; y++) {
    for (let x = 0; x < CANVAS_W; x++) {
      let rgb =
        y < 36
          ? ditherPick(x, y, y / 36, MIST_TOP, MIST_DARK)
          : WATER;

      // Colossal central cypress trunk flaring wide at base and rising straight off top
      const flare = y > 24 ? (y - 24) * 0.85 : 0;
      const halfWidth = 14 + flare + Math.sin(y * 0.25) * 1.4;
      const dx = Math.abs(x - 48);

      if (dx <= halfWidth && y < 40) {
        const ridge = ((x + Math.round(Math.sin(y * 0.2) * 2)) % 5);
        rgb = ridge === 0 ? BARK_DARK : ridge === 1 ? BARK_LIGHT : BARK_MID;

        // Hollow arched climbable entry at the base of the trunk
        if (y >= 24 && y <= 38) {
          const archW = 7 - Math.max(0, 29 - y) * 0.9;
          if (dx < archW) rgb = HOLLOW;
        }
      }

      // Hanging swamp moss curtains on upper flanks
      if (y < 22 && dx > halfWidth - 2 && dx < halfWidth + 5 && ((x + (tick % 2)) % 3 === 0)) {
        rgb = MOSS;
      }

      setPx(x, y, applyCinchedBorder(x, y, rgb));
    }
  }
}

function drawBlightMire(tick) {
  const HAZE_TOP = [26, 36, 20];
  const PEAT = [38, 34, 24];
  const TAR = [6, 8, 6];
  const ACID_DARK = [74, 152, 26];
  const ACID_BRIGHT = [182, 255, 52];

  for (let y = 0; y < CANVAS_H; y++) {
    for (let x = 0; x < CANVAS_W; x++) {
      let rgb = y < 22 ? HAZE_TOP : PEAT;

      // Slick black tar pools across the lower basin
      const pool1 = Math.hypot((x - 36) * 0.65, (y - 34) * 1.45);
      const pool2 = Math.hypot((x - 62) * 0.72, (y - 31) * 1.5);
      if (pool1 < 14 || pool2 < 12) {
        rgb = TAR;
      }

      // Rising toxic neon-chartreuse vapor plumes
      for (const vx of [35, 50, 63]) {
        const swayX = vx + Math.round(Math.sin(y * 0.32 - tick * 0.55 + vx) * 2.5);
        const dist = Math.abs(x - swayX);
        if (y >= 7 && y <= 33 && dist <= 4) {
          const strength = (1 - dist / 5) * (0.4 + (y / 33) * 0.55);
          rgb = ditherPick(x, y, strength, rgb, y > 24 ? ACID_BRIGHT : ACID_DARK);
        }
      }

      // Animated acid tar bubbles popping in the pools
      const b1 = ((tick + 0) % 6);
      const b2 = ((tick + 3) % 6);
      if (Math.hypot(x - 35, y - 34) < (b1 < 3 ? b1 + 1 : 0)) rgb = ACID_BRIGHT;
      if (Math.hypot(x - 62, y - 31) < (b2 < 3 ? b2 + 1 : 0)) rgb = ACID_BRIGHT;

      setPx(x, y, applyCinchedBorder(x, y, rgb, [10, 14, 8]));
    }
  }
}

function drawWispFen(tick) {
  const NIGHT = [10, 18, 22];
  const MARSH = [16, 32, 30];
  const REED = [6, 10, 10];
  const WISP_GLOW = [72, 228, 198];
  const WISP_CORE = [224, 255, 246];

  const wisps = [
    { x: 30, y: 17 + Math.round(Math.sin(tick * 0.4) * 2) },
    { x: 49, y: 14 + Math.round(Math.cos(tick * 0.35 + 1.2) * 2) },
    { x: 67, y: 19 + Math.round(Math.sin(tick * 0.45 + 2.4) * 2) },
  ];

  for (let y = 0; y < CANVAS_H; y++) {
    for (let x = 0; x < CANVAS_W; x++) {
      let rgb = y < 27 ? NIGHT : MARSH;

      for (const w of wisps) {
        // Floating swamp-light above water
        const d = Math.hypot(x - w.x, y - w.y);
        if (d < 8) rgb = ditherPick(x, y, 1 - d / 8, rgb, WISP_GLOW);
        if (d < 1.8) rgb = WISP_CORE;

        // Shimmering reflection in black mirror water below
        if (y >= 28) {
          const refY = 27 + (27 - w.y) * 0.8;
          const rippleX = w.x + Math.round(Math.sin(y * 0.9 + tick * 0.6) * 1.5);
          const rd = Math.hypot((x - rippleX) * 0.9, (y - refY) * 1.4);
          if (rd < 6) rgb = ditherPick(x, y, (1 - rd / 6) * 0.65, rgb, WISP_GLOW);
        }
      }

      // Flanking dark cattail & reed silhouettes
      if ((x < 21 || x > 75) && x % 3 === 0 && y > 16 + ((x * 5) % 9)) {
        rgb = REED;
      }

      setPx(x, y, applyCinchedBorder(x, y, rgb, [6, 10, 10]));
    }
  }
}

const SCENE_DRAWERS = {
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
  const draw = SCENE_DRAWERS[scene.sceneId] ?? drawPlains;
  draw(currentPan, state.stepCount, ambientTick);
  ctx.putImageData(frameImage, 0, 0);
}

function animateHorizonPan() {
  if (prefersReducedMotion.matches) {
    currentPan = targetPan;
    renderCanvas();
    return;
  }

  if (panAnimId !== null) {
    window.cancelAnimationFrame(panAnimId);
  }

  const startPan = currentPan;
  const delta = targetPan - startPan;
  const startTime = performance.now();
  const duration = 230;

  const step = (now) => {
    const t = Math.min(1, (now - startTime) / duration);
    // Crisp ease-out curve synced to the compass dial sweep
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
   Text Stage & Restrained Hardware Juice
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
  el.addEventListener(
    'animationend',
    () => el.classList.remove(className),
    { once: true }
  );
}

function trimLog() {
  while (dom.log.children.length > MAX_LOG_ENTRIES) {
    dom.log.firstElementChild.remove();
  }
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
  if (variant !== 'normal') {
    entry.classList.add(`log-entry--${variant}`);
  }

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

  if (!typewriter || prefersReducedMotion.matches) {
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
        const current = nodes[segIdx];
        current.index++;
        current.el.textContent = current.fullText.slice(0, current.index);
      }
      scrollStageToBottom();
    }, TYPEWRITER_MS);

    activeTypewriter = { finish };
  }

  if (shake) {
    triggerOneShot(entry, 'fx-shake');
  }

  scrollStageToBottom();
}

function renderConsole({ transition = false } = {}) {
  const scene = getViewportScene(state);
  const dirLabel = DIRECTION_VECTORS[state.facing].label;

  dom.console.dataset.theme = scene.theme;
  dom.console.dataset.framing = scene.framing;
  dom.sceneTitle.textContent = `Neon Adventure — ${scene.title}`;
  dom.canvas.setAttribute('aria-label', `${scene.title} (${scene.framing} view)`);

  // Update compass dial (upright orbiting cardinals)
  dom.compassDial.style.setProperty('--dial-angle', `${dialAngle}deg`);
  dom.compassLabel.textContent = `Facing ${dirLabel}`;
  for (const group of dom.cardinalGroups) {
    group.classList.toggle('is-active', group.dataset.cardinal === state.facing);
  }

  renderCanvas();

  if (transition) {
    triggerOneShot(dom.ditherVeil, 'is-dissolving');
    triggerOneShot(dom.canvas, 'fx-tear');
  }
}

/* ==========================================================================
   Input Handlers (Quiet Turns + Restrained Narrative Beats)
   ========================================================================== */

function handleForward() {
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

  const sceneChanged = Boolean(result.biomeChanged || result.poiEntered || result.poiLeft);
  renderConsole({ transition: sceneChanged });

  const biome = getCurrentBiome(state);

  if (result.biomeChanged) {
    lastStepIndex = -1;
    appendRule(biome.name.toUpperCase());
  }

  if (result.poiEntered) {
    const poi = result.poiEntered;
    const segments = [
      `${poi.enterText} `,
      { text: poi.name.toUpperCase(), className: 'fx-badge' },
      '.',
    ];
    if (poi.eerieWord) {
      segments.push(' The air feels ', { text: poi.eerieWord, className: 'fx-tremor' }, '.');
    }
    appendLog({
      prefix: '»',
      variant: 'poi',
      segments,
    });
    return;
  }

  if (result.biomeChanged) {
    appendLog({
      prefix: '»',
      variant: 'biome',
      segments: [
        `${biome.enterText} `,
        { text: biome.name, className: 'fx-highlight' },
        '.',
      ],
    });
    return;
  }

  if (result.poiLeft) {
    appendLog({
      prefix: '>',
      segments: [
        `You step back out from ${result.poiLeft.name} into the open ${biome.name.toLowerCase()}.`,
      ],
    });
    return;
  }

  // Calm, grounded routine footstep
  let lineIdx = (result.tile.flavorIndex + state.stepCount) % biome.stepLines.length;
  if (lineIdx === lastStepIndex && biome.stepLines.length > 1) {
    lineIdx = (lineIdx + 1) % biome.stepLines.length;
  }
  lastStepIndex = lineIdx;

  appendLog({
    prefix: '>',
    segments: [biome.stepLines[lineIdx]],
  });
}

/**
 * Quiet turns: compass rotates + panoramic horizon pans smoothly.
 * Zero log spam so the travel log stays pure narrative.
 */
function handleTurn(turnFn, dialDelta, panDelta) {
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

function handleConfirm() {
  const info = inspectSurroundings(state);
  const tagClass =
    info.aheadStatus === 'wall'
      ? 'fx-danger-badge'
      : info.aheadStatus === 'poi' || info.aheadStatus === 'threshold'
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

function handleUtilityStub(label, detail) {
  appendLog({
    prefix: '#',
    variant: 'system',
    typewriter: false,
    segments: [
      { text: label, className: 'fx-ink-badge' },
      ` ${detail}`,
    ],
  });
}

const ACTIONS = {
  forward: handleForward,
  'turn-left': () => handleTurn(turnLeft, 90, -PAN_PER_QUARTER),
  'turn-right': () => handleTurn(turnRight, -90, PAN_PER_QUARTER),
  'turn-180': () => handleTurn(turn180, -180, PAN_PER_QUARTER * 2),
  confirm: handleConfirm,
  menu: () => handleUtilityStub('MENU', 'Expedition menu offline — reserved for upcoming beats.'),
  back: () => handleUtilityStub('BACK', 'Nothing open to cancel.'),
  map: () => handleUtilityStub('MAP', `Middle-stage cartography offline. Position [${state.x},${state.y}].`),
  blank: () => handleUtilityStub('SLOT', 'Unclaimed hardware switch.'),
};

function flashButton(action) {
  const btn = dom.buttons.find((el) => el.dataset.action === action);
  if (!btn) return;
  btn.classList.add('is-pressed');
  window.setTimeout(() => btn.classList.remove('is-pressed'), 120);
}

function dispatchAction(action, { fromKeyboard = false } = {}) {
  const handler = ACTIONS[action];
  if (!handler) return;
  if (fromKeyboard) flashButton(action);
  handler();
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
    W: 'forward',
    ArrowLeft: 'turn-left',
    a: 'turn-left',
    A: 'turn-left',
    ArrowRight: 'turn-right',
    d: 'turn-right',
    D: 'turn-right',
    ArrowDown: 'turn-180',
    s: 'turn-180',
    S: 'turn-180',
    Enter: 'confirm',
    ' ': 'confirm',
    Escape: 'back',
    Backspace: 'back',
    m: 'map',
    M: 'map',
  };

  window.addEventListener('keydown', (event) => {
    const action = keyMap[event.key];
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

  const biome = getCurrentBiome(state);
  appendRule(biome.name.toUpperCase());
  appendLog({
    prefix: '>',
    segments: [
      'Wide sky opens above the ',
      { text: biome.name, className: 'fx-highlight' },
      '. Forest lies north, swamps to the south — tap ',
      { text: 'ACT', className: 'fx-ink-badge' },
      ' anytime to scout ahead.',
    ],
  });
}

boot();
