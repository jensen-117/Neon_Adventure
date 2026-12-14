import {isTree,stairRow,objectAt,treeState,crown} from './cypress.js';
import {POIS} from './sites.js';
import {CARDINALS,DIRECTION_VECTORS,layoutFor,siteVersion,solid,passage,obstruction} from './passages.js';
export {POIS,CARDINALS,DIRECTION_VECTORS,passage};
import { peculiarity, setting } from './peculiarities.js';
import { visualIds } from './phenomena.js';
import { observation } from './observation.js';
import { landscape, portrait, portraitTypes } from './landscape.js';
import { atmosphere } from './atmosphere.js';
import { siteName } from './journal.js';
import { VERSION, createRng, populate, seedFor } from './world.js';

/**
 * Neon Adventure — Headless Game Engine (v0.6)
 * Pure state machine: City Hub, Rune Gate dialing, 10x10 Master Biome expeditions,
 * 5x5 nesting-doll POI pages, and per-map fog-of-war discovery. Zero DOM access.
 */

export const OVERWORLD_SIZE = 10;
export const POI_SIZE = 5;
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
export function generatePoiFrame(biomeId, poiId, siteKey, page = 1, version = layoutFor(poiId)) {
  const key = siteKey + '/' + page;
  const identity={key,poiId, ...(version===1 ? {} : {layoutVersion:version})};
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
      if (!isExit && y <= 1 && !solid(identity,x,y)) {
        farCandidates.push({ x, y });
      }
    }
    grid.push(row);
  }

  if (page < totalPages && farCandidates.length > 0) {
    const pick = isTree(identity) ? {x:2,y:stairRow(identity)} : farCandidates[Math.floor(createRng(seed)() * farCandidates.length)];
    grid[pick.y][pick.x].feature = 'poi_deeper';
  }

  return {
    ...identity, siteKey,
    kind: 'poi',
    biomeId,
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
      ...(isTree(frame)?{tree:treeState(state.world,frame.siteKey)}:{}),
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
  if(frame.layoutVersion) chart.layoutVersion=frame.layoutVersion;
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
  const {kind:reason,water,x:nextX,y:nextY}=passage(frame);
  const currentTile = getTile(frame, frame.x, frame.y);
  const targetTile = getTile(frame, nextX, nextY);

  if (reason!=='clear') {
    return {
      state,
      moved: false,
      blocked: true, reason, water,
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
      const poiFrame = generatePoiFrame(frame.biomeId, poi.id, tile.siteKey, 1, siteVersion(state.world,tile.siteKey,poi.id));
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
    const deeperFrame = generatePoiFrame(frame.biomeId, poi.id, frame.siteKey, nextPage, siteVersion(state.world,frame.siteKey,poi.id));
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
  const path=passage(frame);
  const ahead=getTile(frame,path.x,path.y);
  const scene=getViewportScene(state);
  const hereLabel=frame.kind==='overworld' && getCurrentTile(state).poiId
    ? scene.title : getFrameTitle(frame,state.world);
  const detail=isTree(frame) && frame.page===1 && frame.changes.drained
    ? ['An old tide mark runs waist-high along the wall.','Tiny shells cling to the wood below it.','One of the shells is making for higher ground.'][index%3]
    : observation(state.address,scene,frame.facing,index);
  function reply(aheadStatus,cue) {
    return {hereLabel,aheadStatus,detail,cue,summary:detail+' '+cue};
  }
  const here=objectAt(state.world,frame);
  if(here?.id==='crown' && index===1) return reply('poi',crown(state));
  const local=here?here.hint+' ':'';
  if(path.water) return reply('wall',local+'The way '+direction+' lies under water.');
  if(path.kind!=='clear') return reply('wall',local+obstruction(path.kind,frame.facing,frame,path.water));
  const next=objectAt(state.world,frame,path.x,path.y);
  if(next) return reply('poi',local+next.name+' lies just '+direction+'.');
  if(frame.kind==='overworld' && ahead.poiId) {
    const name=siteName(state.world,ahead.siteKey,getPoi(ahead.poiId),true);
    return reply('poi',`Just ${direction}, you catch sight of ${name}.`);
  }
  if(ahead.feature==='return_gate') return reply('poi',`Just ${direction}, the return rune hums gently.`);
  if(ahead.feature==='poi_deeper') {
    const verb=getPoi(frame.poiId).depthStyle==='ascent' ? 'climbs higher' : 'leads deeper';
    return reply('poi',local+`Just ${direction}, a passage ${verb}.`);
  }
  if(ahead.feature==='poi_exit') return reply('poi',local+`Just ${direction}, the way back lies open.`);
  return reply('open',local+`Clear ground stretches ${direction}.`);
}

// Menus are transient. Recompute offered verbs on commit so a stale or
// repeated action cannot change a different room.
export function interaction(state) {
  const f=getActiveFrame(state);
  const obj=objectAt(state.world,f);
  if(!obj) return null;
  const {drained,ladder}=treeState(state.world,f.siteKey);
  const verbs={
    foot:[['up','Climb to Tier II'],['exit','Leave the tree']],
    sluice:[drained?['fill','Refill the pool']:['drain','Lift the board']],
    fish:[['rescue','Float the bark cup']],
    ladder:[ladder?['down','Climb to the roots']:['lower','Lower the ladder']],
    crown:[['watch','Look into the pool']],
  }[obj.id];
  if(!verbs) return null;
  return {id:'interaction',kind:'interaction',title:obj.name,subtitle:'ACT choose · BACK cancel',
    note:obj.hint.split(' ACT')[0],cursor:0,
    items:[...verbs,['cancel','Leave it be']].map(([id,name])=>({id,name}))};
}

export function interact(state,id) {
  if(id==='cancel'||!interaction(state)?.items.some(i=>i.id===id)) return {state};
  const f=getActiveFrame(state);
  const change=(key,value,line)=>({state:recordChange(state,key,value),line});
  switch(id){
    case 'drain': return change('drained',true,'The board gives with a gulp. A carved stair rises north out of the foam.'+
      (f.changes.rescued?' An empty cup bobs to the west.':' Something silver flaps to the west.'));
    case 'fill': return change('drained',false,'The board slides home. Water swallows the stair and the west ledge.'+
      (f.changes.rescued?'':' A small fish darts into the shade.'));
    case 'rescue': return change('rescued',true,'You ease the bark cup into a trickle. The minnow noses your thumb once, then swims upstream.');
    case 'lower': return change('ladder',true,'The ladder unfolds, rung by rung. A hollow knock comes from the entrance far below. ACT here to climb down.');
    case 'watch': return {state,line:crown(state)};
    case 'exit': return retreatLayer(state);
    case 'up': {
      const base=generatePoiFrame(f.biomeId,f.poiId,f.siteKey,2,f.layoutVersion);
      const result=arrive(state,{...base,x:0,y:2,facing:'S'});
      return {...result,line:'You climb straight to Tier II. The air smells of warm mushrooms.'};
    }
    case 'down': {
      // The parked parent may be at the ordinary stair. Land on the threshold.
      const back=retreatLayer(state).state;
      return {state:updateTopFrame(back,{...getActiveFrame(back),x:2,y:4,facing:'N'}),
        line:'You climb down to the entrance. The ladder stays put. ACT to climb or leave.'};
    }
  }
}
