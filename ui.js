import { recordFinding } from './field-records.js';
import { lookCount } from './observation.js';
import { encounter } from './peculiarities.js';
import { footsteps, stepKind } from './footsteps.js';
import { arrival } from './narration.js';
import { createIris, DORMANT, TUNING, ALIGNED, CROSSING } from './aperture.js';
import { annotate, limitFor, siteName } from './journal.js';
import { createGate } from './gate.js';
import { createDesk } from './desk.js';
import { atlasPage, coordinate, coverage, discoveries, inspectChart, inspectCell } from './atlas.js';
import { RINGS, parseAddress } from './addresses.js';
// Neon Adventure v0.5 · The World
import { createVistaRenderer } from './vistas.js';
import { selectionList, nextIndex, revealSelection, textBlock } from './components.js';
import { bindInputs } from './input.js';
import { createViewport } from './viewport.js';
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
const PAN_PER_QUARTER = 36;
const AMBIENT_TICK_MS = 200;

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
  mapAddress: document.getElementById('map-address'),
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

const media = window.matchMedia('(prefers-reduced-motion: reduce)');
const settings = {
  instant:false, reduced:false,
  toggleText() { this.instant = !this.instant; saveSettings(); flushActiveTypewriter(); },
  toggleMotion() { this.reduced = !this.reduced; saveSettings(); syncMotion(); },
};
function saveSettings() {
  try { localStorage.setItem('neon-options',JSON.stringify(settings)); }
  catch { showDeckNote('Options apply to this session only.'); }
}
const prefersReducedMotion = { get matches() { return settings.reduced || media.matches; } };
const field = document.getElementById('signature');
let desk;
function sceneForDisplay() {
  return desk?.home() ? { sceneId:'twilight', theme:'city', framing:'panoramic', title:'Haven at twilight' }
    : getViewportScene(state);
}
function restore(save, name) {
  clearLog();
  state = save?.state ?? createInitialState();
  const frame = getActiveFrame(state);
  syncCompassToFacing(frame?.facing ?? 'N');
  if (save) {
    gate.restore(save.rings);
    viewer.reset({ id:frame ? 'log' : 'city' });
    cityNote = 'Welcome to Haven, '+name+'.';
    if (!frame) currentPan = targetPan = state.cityCursor * 22;
  }
  renderConsole();
  if (frame) {
    appendRule((state.world.journal?.[state.address.key]?.nickname ?? state.address.name).toUpperCase());
    appendLog({ segments:[name+' · '+getFrameTitle(frame,state.world)+' · Facing '+DIRECTION_VECTORS[frame.facing].label+'.'], typewriter:false });
    regionalStory=encounter(state.address,state.world.regions[state.address.key].visits);
    observe();
  }
}

let state = createInitialState();
let dialAngle = 0;
let currentPan = 0;
let targetPan = 0;
let panAnimId = null;
let ambientTick = 0;
let activeTypewriter = null;
let narrateStep=footsteps();
let regionalStory=null;
let consecutiveLooks=0;
let lookIndex=0;
function resetLook() {
  lookIndex=0;
  consecutiveLooks=0;
}

const gate = createGate(dom.stageFrame, dispatchAction, prefersReducedMotion,
  () => new Set(Object.keys(state.world.regions)));
const viewer = createViewport({ id: 'city' });
let cityNote = 'Select a destination along the avenue.';

let drawVista;
let previewVista;
const iris=createIris();
let crossing=null, irisFrame=null;
function renderCanvas() {
  let scene = previewVista ?? sceneForDisplay();
  const frame = getActiveFrame(state);
  if(scene.sceneId==='rune_gate' || crossing) {
    const dial=viewer.active.id==='words' ? viewer.parent : viewer.active;
    const stage=crossing ? CROSSING : dial.id!=='dial' ? DORMANT : dial.cursor===3 ? ALIGNED : TUNING;
    const address=crossing ?? (stage ? dial.address : parseAddress(gate.choices()[scene.gateBiome]));
    scene=iris.sample(address,stage,gate.angle(),dial.spinning,performance.now(),ambientTick,prefersReducedMotion.matches);
    if(iris.moving && irisFrame===null) {
      irisFrame=requestAnimationFrame(()=>{ irisFrame=null; renderCanvas(); });
    }
    if(crossing && !iris.moving) {
      crossing=null;
      iris.reset();
      scene=sceneForDisplay();
    }
  } else iris.reset();
  drawVista(scene, currentPan, frame?.stepCount ?? 0, ambientTick);
}

function stopPan() {
  if (panAnimId !== null) window.cancelAnimationFrame(panAnimId);
  panAnimId = null;
  currentPan = targetPan;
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
  regionalStory=null;
  resetLook();
  narrateStep=footsteps();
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

  const bodyEl = textBlock(segments, 'span');
  entry.appendChild(bodyEl);
  dom.log.appendChild(entry);
  trimLog();

  if (typewriter && !settings.instant && !prefersReducedMotion.matches && viewer.active.id === 'log') {
    entry.classList.add('fx-typewriter');
    const nodes = Array.from(bodyEl.childNodes, el => {
      const fullText = el.textContent;
      el.textContent = '';
      return { el, fullText, index: 0 };
    });

    let segIdx = 0;
    let timerId = null;
    const finish = () => {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
      for (const node of nodes) node.el.textContent = node.fullText;
      entry.classList.remove('fx-typewriter');
      scrollStageToBottom();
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
      name: frame.page > 1 ? 'Step Back' : `Leave ${siteName(state.world,frame.siteKey,poi)}`,
      subtitle: frame.page > 1 ? 'Return to the prior passage' : 'Withdraw to open ground',
    });
  }
  if (frame) items.push({
    id: 'recall',
    name: 'Recall to Haven',
    subtitle: 'Step back through the Rune Gate',
  });
  return items.concat([
    { id:'atlas', name:'Atlas' },
    { id:'quick', name:'Quick Save' }, { id:'manual', name:'Save Adventure' },
    { id:'load', name:'Load Adventure' },
    { id:'export', name:'Export Adventure' }, { id:'import', name:'Import Adventure' },
    { id:'options', name:'Options' },
    { id:'title', name:'Return to Title' },
  ]);
}

function menuModel() {
  switch (viewer.active.id) {
    case 'atlas':
    case 'desk': return viewer.active;
    case 'city':
      return {
        title: 'Haven Avenue', subtitle: 'Warm gables rise above the cobbles.',
        note: cityNote, items: CITY_LOCATIONS, cursor: state.cityCursor,
      };
    case 'rune_gate':
      return {
        title: 'Rune Gate', subtitle: 'Choose a biome. USE spins its rings.',
        note: viewer.active.onAtlas ? 'ACT open Atlas · BACK Haven' : 'ACT dial · LOOK discovery · MENU Atlas',
        items: [...RUNE_DESTINATIONS,{ id:'atlas',name:'Atlas',subtitle:'Consult your field journal' }],
        cursor: viewer.active.onAtlas ? RUNE_DESTINATIONS.length : state.runeCursor,
      };
    case 'words': {
      const { items, ring, cursor } = viewer.active;
      return { title: RINGS[ring], subtitle: 'ACT to set · BACK to cancel',
        note: items[cursor].hint, items, cursor };
    }
    case 'pause':
      return {
        title: getFrameTitle(getActiveFrame(state),state.world), subtitle: desk.name() + (state.stack.length ? ' · ' + state.address.name : ''),
        note: 'USE quick save · BACK resume',
        items: getPauseMenuItems(), cursor: viewer.active.cursor,
      };
  }
}

function renderMenuView() {
  const old = viewer.active;
  if (old.kind === 'atlas' && old.world !== state.world) {
    const fresh = atlasPage(state.world,state.mode === 'rune_gate',desk.name(),old.route);
    fresh.cursor = Math.min(old.cursor,fresh.items.length-1);
    fresh.scroll = old.scroll;
    viewer.replace(fresh);
  }
  const { title, subtitle, note, items, cursor } = menuModel();
  const editor = viewer.active.editor;
  const attached = dom.menuView.querySelector('.journal-input');
  if (editor !== attached) {
    attached?.remove();
    if (editor) dom.menuList.before(editor);
  }
  dom.menuView.dataset.page = viewer.active.kind ?? '';
  field.hidden = viewer.active.kind !== 'clerk';
  dom.menuTitle.textContent = title.toUpperCase();
  dom.menuSubtitle.textContent = subtitle ?? '';
  dom.menuNote.textContent = note;
  const list = selectionList({ items, cursor, onPick: index => dispatchAction('confirm', index) });
  list.id = 'menu-list';
  dom.menuList.replaceWith(list);
  dom.menuList = list;
  dom.menuList.scrollTop = viewer.active.scroll ?? 0;
  revealSelection(list);
}

function renderMapView() {
  const remote = viewer.active.id === 'inspect' ? viewer.active : null;
  const player = getActiveFrame(state);
  const frame = remote?.chart ?? player;
  if (!frame) return;
  dom.mapView.classList.toggle('inspecting',Boolean(remote));
  const visitedSet = new Set(frame.visited);
  const focus = remote ?? frame;
  const title = (frame.heading ?? getFrameTitle(frame,state.world)).toUpperCase();
  const suffix = title.match(/ · (TIER|DEPTH) [IVX0-9]+$/)?.[0];
  dom.mapTitle.textContent = title;
  if (suffix) {
    const name = document.createElement('span');
    name.textContent = title.slice(0,-suffix.length);
    dom.mapTitle.replaceChildren(name,suffix);
  }
  dom.mapStatus.textContent = coverage(visitedSet.size,frame.width)+' CHARTED';
  const coords = coordinate(focus.x,focus.y);
  const address = frame.address ?? state.address.name;
  dom.mapAddress.textContent = remote ? 'ATLAS · '+coords+' · '+address : address+' · '+coords;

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

      const isPlayer = player?.key === frame.key && x === player.x && y === player.y;
      if (remote) {
        cell.onclick = () => dispatchAction('point',y*frame.width+x);
        if (x === remote.x && y === remote.y) cell.classList.add('inspection-cursor');
      }
      const isVisited = visitedSet.has(tileKey(x, y));

      if (isPlayer) {
        cell.classList.add('map-cell--player');
        cell.textContent = FACING_ARROWS[player.facing];
      } else if (isVisited) {
        cell.classList.add('map-cell--visited');
        let glyph = '·';
        let landmark = false;

        if (tile.feature === 'return_gate') {
          glyph = '❂';
          landmark = true;
        } else if (tile.feature === 'poi_deeper') {
          const ascending = getPoi(frame.poiId).depthStyle === 'ascent';
          glyph = ascending ? '↑' : '↓';
          cell.setAttribute('aria-label', ascending ? 'Passage up' : 'Passage down');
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

  dom.mapLegend.scrollTop = 0;
  if (remote) {
    const info = inspectCell(state.world,frame,remote.x,remote.y,remote.look);
    const hint = remote.look ? coords+' · '+info : info+' · LOOK inspect · BACK return';
    dom.mapLegend.textContent = hint;
    return;
  }
  if (viewer.active.reply && viewer.active.replyJournal === state.world.journal) {
    dom.mapLegend.textContent = viewer.active.reply;
    return;
  }
  // Contextual legend line for whatever sits beneath the player's boots
  if (frame.kind === 'overworld' && curTile.poiId) {
    const poi = getPoi(curTile.poiId);
    dom.mapLegend.textContent =
      poi.kind === 'dungeon'
        ? `${siteName(state.world,curTile.siteKey,poi,true)} — press ACT to venture inside.`
        : `${siteName(state.world,curTile.siteKey,poi,true)} — press ACT to draw closer.`;
  } else if (curTile.feature === 'return_gate') {
    dom.mapLegend.textContent = 'Return Rune — press ACT to step back to Haven.';
  } else if (curTile.feature === 'poi_deeper') {
    const poi = getPoi(frame.poiId);
    const dir = poi?.depthStyle === 'ascent' ? 'climb higher' : 'venture deeper';
    dom.mapLegend.textContent = `Passage onward — press ACT to ${dir}.`;
  } else if (curTile.feature === 'poi_exit') {
    dom.mapLegend.textContent = 'Threshold — press ACT to withdraw.';
  } else {
    dom.mapLegend.textContent = 'LOOK to scout · MAP or BACK for the log.';
  }
}

function renderConsole({ transition = false } = {}) {
  const scene = sceneForDisplay();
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

  const id = viewer.active.id;
  gate.render(viewer.active);
  const activeStageMode = id === 'inspect' ? 'map' : ['atlas', 'desk', 'city', 'rune_gate', 'words'].includes(id) ? 'menu' : id;
  dom.stageFrame.dataset.stageMode = activeStageMode;
  dom.stage.hidden = activeStageMode !== 'log';
  dom.mapView.hidden = activeStageMode !== 'map';
  dom.menuView.hidden = activeStageMode !== 'menu' && activeStageMode !== 'pause';

  for (const [button, mode] of [[dom.btnMap, 'map'], [dom.btnMenu, 'pause']]) {
    button.classList.toggle('is-toggled', id === mode);
    button.setAttribute('aria-pressed', String(id === mode));
  }

  if (activeStageMode === 'map') {
    renderMapView();
  } else if (activeStageMode === 'menu' || activeStageMode === 'pause') {
    renderMenuView();
  } else if (id === 'log') {
    dom.stage.scrollTop = viewer.active.scroll ?? dom.stage.scrollHeight;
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
  stopPan();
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
    viewer.push({ id: 'rune_gate' });
    renderConsole({ transition: true });
    return;
  }
  cityNote = loc.stubText;
  renderConsole();
}

function dialInput(action, index) {
  const frame = viewer.active;
  switch (gate.input(frame, action, index)) {
    case 'close': viewer.pop(); break;
    case 'cross': return activateRuneDeployment(frame.address);
    case 'list': viewer.push(gate.list(frame)); break;
    case 'inspect': {
      const word = frame.address.words[frame.cursor];
      return showDeckNote(word ? RINGS[frame.cursor] + ' · ' + word.name + ' — ' + word.hint : gate.stats());
    }
  }
  renderConsole();
}

function activateRuneDeployment(address) {
  crossing=prefersReducedMotion.matches ? null : address;
  const deployed = deployToBiome(state, address);
  state = deployed.state;
  viewer.reset({ id: 'log' });
  syncCompassToFacing(deployed.frame.facing);
  clearLog();

  renderConsole();
  const visit=state.world.regions[address.key].visits;
  regionalStory=encounter(address,visit);
  const hint=regionalStory?.arrival();
  appendRule((state.world.journal?.[address.key]?.nickname ?? address.name).toUpperCase());
  appendLog({
    prefix: '»',
    variant: 'biome',
    segments: [
      { text: deployed.biome.name, className: 'fx-highlight' },
      ' · '+arrival(address,visit)+(hint ? ' '+hint : ''),
    ],
  });
}

function activatePauseSelection() {
  const items = getPauseMenuItems();
  const chosen = items[viewer.active.cursor];
  if (!chosen) return;

  if (chosen.id === 'atlas') return openAtlas();
  if (['quick','manual','load','options','title','export','import'].includes(chosen.id)) return desk.pause(chosen.id);
  if (chosen.id === 'resume') {
    viewer.pop();
    renderConsole();
    return;
  }

  if (chosen.id === 'retreat') {
    const res = retreatLayer(state);
    resetLook();
    state = res.state;
    viewer.pop();
    if (res.kind === 'retreat_poi') {
      if (viewer.active.id === 'map') viewer.active.reply = '';
      syncCompassToFacing(res.toFrame.facing);
      renderConsole({ transition: true });
      appendRule(getFrameTitle(res.toFrame,state.world).toUpperCase());
      appendLog({
        prefix: '»',
        segments: [`You withdraw back into ${getFrameTitle(res.toFrame,state.world)}.`],
      });
    } else {
      viewer.reset({ id: 'city' });
      cityNote = 'You return safely to Haven Avenue.';
      renderConsole({ transition: true });
    }
    return;
  }

  if (chosen.id === 'recall') {
    state = returnToCity(state);
    viewer.reset({ id: 'city' });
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

let hubTimer, bob;
function footfall() {
  const hub=document.querySelector('.compass-hub');
  clearTimeout(hubTimer);
  hub.classList.add('stepping');
  hubTimer=setTimeout(()=>hub.classList.remove('stepping'),150);
  bob?.cancel();
  if(!prefersReducedMotion.matches) {
    bob=dom.canvas.animate([{translate:'0 0'},{translate:'0 1px'},{translate:'0 0'}],
      {duration:140,easing:'ease-in-out'});
  }
}

function handleExploreForward() {
  const previous=getActiveFrame(state);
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
  resetLook();
  renderConsole({ transition: sceneChanged });
  footfall();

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
      { text: siteName(state.world,result.tile.siteKey,poi,true).toUpperCase(), className: 'fx-badge' },
      `.${actionCue}`,
    ];
    if (poi.eerieWord) {
      segments.push(' The air feels ', { text: poi.eerieWord, className: 'fx-tremor' }, '.');
    }
    appendLog({ prefix: '»', variant: 'poi', segments });
    return;
  }

  if (result.poiLeft && !result.featureHit) {
    appendLog({
      prefix: '>',
      segments: [
        `You leave ${siteName(state.world,result.previousSite,result.poiLeft)} behind and step back into the open ${biome.name.toLowerCase()}.`,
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
        ' to continue.',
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

  const familiar=previous.visited.includes(tileKey(frame.x,frame.y));
  const history=frame.kind==='poi' ? state.world.charts[frame.key].history : state.world.regions[frame.key];
  const visit=history?.visits ?? 1;
  const sign=regionalStory?.step(frame,stepKind(frame,visit,familiar)==='quiet');
  const line=sign ?? narrateStep(state.address,frame,visit,familiar,getPoi(frame.poiId));
  if(sign) chartReply(sign);
  if(line) appendLog({ prefix:'>',segments:[line] });
}

function handleExploreTurn(turnFn, dialDelta, panDelta) {
  resetLook();
  const result = turnFn(state);
  state = result.state;
  dialAngle += dialDelta;
  targetPan += panDelta;

  const scene = sceneForDisplay();
  renderConsole();
  if (scene.framing === 'panoramic') {
    animateHorizonPan();
  } else {
    stopPan();
  }
}

function handleExploreConfirm() {
  const transition = enterPoiOrDeeper(state);
  if (transition) {
    if (transition.kind !== 'visit_vignette') resetLook();
    if (transition.kind === 'enter_poi') {
      state = transition.state;
      syncCompassToFacing(transition.frame.facing);
      renderConsole({ transition: true });
      appendRule(getFrameTitle(transition.frame,state.world).toUpperCase());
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
      appendRule(getFrameTitle(transition.frame,state.world).toUpperCase());
      const verb = transition.poi.depthStyle === 'ascent' ? 'climb higher' : 'press deeper';
      appendLog({
        prefix: '»',
        variant: 'poi',
        segments: [`You ${verb} into ${getFrameTitle(transition.frame,state.world)}.`],
      });
      return;
    }

    if (transition.kind === 'retreat_poi') {
      state = transition.state;
      syncCompassToFacing(transition.toFrame.facing);
      renderConsole({ transition: true });
      appendRule(getFrameTitle(transition.toFrame,state.world).toUpperCase());
      appendLog({
        prefix: '»',
        segments: [`You emerge back into ${getFrameTitle(transition.toFrame,state.world)}.`],
      });
      return;
    }

    if (transition.kind === 'visit_vignette') {
      chartReply(transition.poi.visitText);
      appendLog({
        prefix: '◆',
        variant: 'poi',
        segments: [
          { text: siteName(state.world,getCurrentTile(state).siteKey,transition.poi,true).toUpperCase(), className: 'fx-badge' },
          ` ${transition.poi.visitText}`,
        ],
      });
      return;
    }

    if (transition.kind === 'return_city') {
      state = transition.state;
      viewer.reset({ id: 'city' });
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

// Keep answers readable until the next trail action, including across MENU.
function chartReply(text) {
  if (viewer.active.id !== 'map') return;
  viewer.active.reply = text;
  viewer.active.replyJournal = state.world.journal;
  dom.mapLegend.textContent = text;
  dom.mapLegend.scrollTop = 0;
}

function observe(deliberate=false) {
  const info = inspectSurroundings(state,lookIndex);
  if (!info) return;
  consecutiveLooks=deliberate ? consecutiveLooks+1 : 0;
  const found=deliberate && regionalStory?.investigate(getActiveFrame(state),consecutiveLooks>=2);
  // Insert the special reading without skipping either half of a local story.
  if(!found) lookIndex=(lookIndex+1)%lookCount;
  const detail=found ? found.detail : info.detail;
  const before=state;
  if(found) state=recordFinding(state,found);
  const notice=before!==state ? 'Peculiarity recognized · '+found.name+' · Atlas updated.' : '';
  chartReply([info.cue,detail,notice].filter(Boolean).join(' '));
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
      ` ${detail} ${info.cue}`,
    ],
  });
  if(notice) appendLog({prefix:'✧',typewriter:false,variant:'discovery',segments:[notice]});
}

/* ==========================================================================
   Unified Action Router (D-Pad Doubles Cleanly for Menus & Walking)
   ========================================================================== */

// Temporary feedback stays inside the viewer and never changes the player's location.
let noteTimer;
function showDeckNote(message) {
  dom.deckNote.textContent = message;
  dom.deckNote.hidden = false;
  noteTimer = window.setTimeout(() => { dom.deckNote.hidden = true; }, 3200);
}

const reserved = {
  pack: 'Your pack is empty.',
  use: 'Nothing ready to use.',
};

const steps = { forward: -1, 'turn-left': -1, 'turn-right': 1, 'turn-180': 1 };

function openAtlas() {
  viewer.push(atlasPage(state.world,state.mode === 'rune_gate',desk.name()));
  renderConsole();
}

function closeAtlas() {
  while (['atlas','inspect'].includes(viewer.active.id)) viewer.pop();
}

function journalEditor({key,field}) {
  const original = state.world.journal?.[key]?.[field] ?? '';
  const rename = field === 'nickname';
  const title = rename ? (key.includes('@') ? 'Rename landmark' : 'Rename region') : key.includes('@') ? 'Landmark notes' : 'Field notes';
  const editor = document.createElement(rename ? 'input' : 'textarea');
  editor.maxLength = limitFor(key,field);
  editor.setAttribute('aria-label',title);
  editor.className = 'journal-input';
  editor.value = original;
  const screen = { id:'atlas',kind:'editor',key,field,original,editor,title,cursor:0,
    items:[{name:rename ? 'Save name' : 'Save note'},{name:'Cancel'}] };
  editor.oninput = () => {
    screen.note = editor.value.length+' / '+editor.maxLength+' · BACK cancel';
    dom.menuNote.textContent = screen.note;
  };
  editor.oninput();
  viewer.push(screen);
  renderConsole();
  editor.focus();
}

function askJournal(title,note,label,yes) {
  viewer.push({id:'atlas',kind:'journal-confirm',title,note,cursor:0,yes,
    items:[{name:'Cancel'},{name:label}]});
}

function editInput(action,index) {
  const f = viewer.active;
  if (action in steps) f.cursor = nextIndex(f.items,f.cursor,steps[action]);
  else if (['back','menu','confirm'].includes(action)) {
    const pick = index ?? f.cursor;
    if (f.kind === 'journal-confirm') {
      viewer.pop();
      if (action === 'confirm' && pick === 1) f.yes();
    } else if (action === 'confirm' && pick === 0) {
      const text = f.editor.value.trim();
      if (!text && f.field === 'nickname') return showDeckNote('Enter a name or use Remove nickname.');
      state = annotate(state,f.key,f.field,text);
      viewer.pop();
    } else {
      const leave = () => action === 'menu' ? closeAtlas() : viewer.pop();
      if (f.editor.value === f.original) leave();
      else askJournal('Discard changes?','Your last saved entry will stay intact.','Discard',leave);
    }
  }
  renderConsole();
}

function inspectInput(action,index) {
  const f = viewer.active;
  if (action === 'back' || action === 'map') viewer.pop();
  else if (action === 'menu') closeAtlas();
  else {
    const {width,height} = f.chart;
    if (action === 'point') {
      f.x = index % width;
      f.y = Math.floor(index/width);
    }
    if (action === 'forward') f.y = Math.max(0,f.y-1);
    if (action === 'turn-180') f.y = Math.min(height-1,f.y+1);
    if (action === 'turn-left') f.x = Math.max(0,f.x-1);
    if (action === 'turn-right') f.x = Math.min(width-1,f.x+1);
    const site = f.chart.grid[f.y][f.x]?.siteKey;
    if (action === 'confirm' && site) {
      viewer.push(atlasPage(state.world,state.mode === 'rune_gate',desk.name(),{site}));
    }
    f.look = action === 'look' || action === 'confirm';
  }
  renderConsole();
}

function atlasInput(action,index) {
  const page = viewer.active;
  if (page.kind !== 'atlas') return editInput(action,index);
  const item = page.items[index ?? page.cursor];
  if (action === 'back') viewer.pop();
  else if (action === 'menu') closeAtlas();
  else if (action in steps) page.cursor = nextIndex(page.items,page.cursor,steps[action]);
  else if (action === 'use' || action === 'confirm' || action === 'look') {
    page.cursor = index ?? page.cursor;
    const bookmark = item.bookmark ?? item.favorite ?? page.route.region;
    if (action === 'look') return showDeckNote([item.name,item.value,item.subtitle].filter(v => v != null).join(' · '));
    if (action === 'use' || item.favorite) {
      if (!bookmark) return showDeckNote('Highlight a region to toggle its star.');
      state = annotate(state,bookmark,'favorite',!state.world.journal?.[bookmark]?.favorite);
    } else if (item.chart) {
      const chart = inspectChart(state.world,item.chart);
      const here = getActiveFrame(state);
      const origin = here?.key === chart.key ? here : null;
      const [x,y] = chart.visited[0].split(',').map(Number);
      viewer.push({id:'inspect',chart,x:origin?.x ?? x,y:origin?.y ?? y});
    } else if (item.edit) return journalEditor(item.edit);
    else if (item.remove) {
      askJournal('Remove nickname?','The original name will return.','Remove',() => {
        state = annotate(state,item.remove,'nickname','');
      });
    } else if (item.attune && state.mode === 'rune_gate') {
      const biome = RUNE_DESTINATIONS.find(b => item.attune.startsWith(b.id+'/'));
      while (viewer.active.id !== 'rune_gate' && viewer.parent) viewer.pop();
      viewer.active.onAtlas = false;
      state = moveRuneCursor(state,RUNE_DESTINATIONS.indexOf(biome)-state.runeCursor);
      viewer.push(gate.attune(biome,item.attune));
    } else if (item.replace) viewer.replace(item.replace());
    else if (item.open) {
      const next = item.open();
      if (next) viewer.push(next);
      else viewer.pop();
    } else return showDeckNote([item.name,item.value,item.subtitle].filter(v => v != null).join(' · '));
  } else return;
  renderConsole();
}

function menuInput(action, index) {
  const { items, cursor } = menuModel();
  const id = viewer.active.id;
  if (id === 'rune_gate' && viewer.active.onAtlas && action === 'use') return openAtlas();
  if (action === 'use' && (id === 'rune_gate' || id === 'words')) {
    if (id === 'words') viewer.pop();
    else viewer.push(gate.open(RUNE_DESTINATIONS[state.runeCursor]));
    return dialInput('use');
  }
  if (action === 'look') {
    if (id === 'rune_gate') return showDeckNote(gate.stats());
    if (id === 'words') return showDeckNote(items[cursor].hint);
    const item = items[cursor];
    return showDeckNote(item.stubText ?? item.subtitle ?? item.name);
  }
  const target = index ?? nextIndex(items, cursor, steps[action] ?? 0);
  if (action === 'confirm' && (!items[target] || items[target].disabled)) return;
  const delta = target < 0 ? 0 : target - cursor;
  if (delta) {
    if (id === 'city') {
      state = moveCityCursor(state, delta);
      targetPan = state.cityCursor * 22;
      cityNote = 'Select a destination along the avenue.';
    } else if (id === 'rune_gate') {
      viewer.active.onAtlas = target === RUNE_DESTINATIONS.length;
      if (!viewer.active.onAtlas) state = moveRuneCursor(state,target-state.runeCursor);
    } else {
      viewer.active.cursor = (cursor + delta + items.length) % items.length;
    }
    if (action !== 'confirm') {
      renderConsole();
      if (id === 'city') animateHorizonPan();
      return;
    }
  }

  if (action === 'confirm') {
    if (id === 'city') {
      if (delta) animateHorizonPan();
      return activateCitySelection();
    }
    if (id === 'rune_gate') {
      if (viewer.active.onAtlas) return openAtlas();
      viewer.push(gate.open(RUNE_DESTINATIONS[state.runeCursor]));
      return renderConsole();
    }
    if (id === 'words') {
      const choice = viewer.active;
      viewer.pop();
      gate.choose(viewer.active, choice);
      return renderConsole();
    }
    return activatePauseSelection();
  }
  if (action === 'map') {
    if (id !== 'pause' || !getActiveFrame(state)) return showDeckNote('No wild chart is open in Haven.');
    // MAP is a shortcut to the live chart. Never stack duplicates.
    if (viewer.parent.id === 'map') viewer.pop();
    else viewer.replace({ id: 'map' });
    return renderConsole();
  }
  if (action !== 'back' && action !== 'menu') return;
  if (id === 'city' && action === 'menu') {
    viewer.push({ id:'pause', cursor:0 });
    return renderConsole();
  }
  if (id === 'city') return showDeckNote('Choose the Rune Gate to dial a realm.');
  viewer.pop();
  if (id === 'rune_gate') {
    state = returnToCity(state);
    cityNote = 'You step away from the humming stone wheel.';
  }
  renderConsole({ transition: id === 'rune_gate' });
}

function travelInput(action) {
  const chart = viewer.active.id === 'map';
  if (action === 'menu') {
    viewer.push({ id: 'pause', cursor: 0 });
    return renderConsole();
  }
  if (action === 'map' || action === 'back') {
    if (chart) viewer.pop();
    else if (action === 'map') viewer.push({ id: 'map' });
    else return;
    return renderConsole();
  }
  if (chart) viewer.active.reply = '';
  switch (action) {
    case 'look': return observe(true);
    case 'confirm': return handleExploreConfirm();
    case 'forward': return handleExploreForward();
    case 'turn-left': return handleExploreTurn(turnLeft, 90, -PAN_PER_QUARTER);
    case 'turn-right': return handleExploreTurn(turnRight, -90, PAN_PER_QUARTER);
    case 'turn-180': return handleExploreTurn(turn180, -180, PAN_PER_QUARTER * 2);
  }
}

const screens = {
  city: menuInput, rune_gate: menuInput, pause: menuInput, words: menuInput, dial: dialInput,
  log: travelInput, map: travelInput, atlas: atlasInput, inspect: inspectInput,
};

function dispatchAction(action, index) {
  // Travel already happened. Any input finishes the cosmetic reveal immediately.
  if(crossing) { crossing=null; renderCanvas(); }
  window.clearTimeout(noteTimer);
  dom.deckNote.hidden = true;
  const current = viewer.active;
  if (desk.blocked()) return;
  if (current.id === 'desk') {
    current.scroll = dom.menuList.scrollTop;
    return desk.input(action,index);
  }
  if (action === 'self') return showDeckNote(desk.name());
  if (action === 'use' && current.id === 'pause') return desk.pause('quick');
  const spin = action === 'use' && ['rune_gate', 'words', 'dial','atlas'].includes(current.id);
  if (reserved[action] && !spin) return showDeckNote(reserved[action]);
  if (!dom.menuView.hidden) current.scroll = dom.menuList.scrollTop;
  if (current.id === 'log') {
    flushActiveTypewriter();
    // Follow new entries only if the reader was already at the bottom.
    current.scroll = dom.stage.scrollHeight - dom.stage.clientHeight - dom.stage.scrollTop < 2
      ? null : dom.stage.scrollTop;
  }
  const before = state;
  const rings = gate.choices();
  if (action === 'menu' && state.mode === 'rune_gate' && !['atlas','inspect'].includes(current.id)) return openAtlas();
  screens[current.id](action, index);
  const notices = discoveries(before,state);
  if (notices.length) {
    const message = notices.join(' ');
    appendLog({ prefix:'✧', typewriter:false, variant:'discovery', segments:[message] });
    if (viewer.active.id === 'map') chartReply(message+' '+dom.mapLegend.textContent);
  }
  if (!desk.home() && (before !== state || rings !== gate.choices())) desk.changed(state,gate.choices());
}

let ambientTimer;
function syncMotion() {
  dom.console.classList.toggle('still', prefersReducedMotion.matches);
  window.clearInterval(ambientTimer);
  if (prefersReducedMotion.matches) {
    stopPan();
    bob?.cancel();
    flushActiveTypewriter();
    renderCanvas();
    return;
  }
  ambientTimer = window.setInterval(() => {
    ambientTick++;
    if (panAnimId === null) {
      renderCanvas();
    }
  }, AMBIENT_TICK_MS);
}

async function boot() {
  const preview = new URLSearchParams(location.search).get('preview');
  const ridge = preview === 'machine' ? await import('./ridge.js') : null;
  drawVista = createVistaRenderer(dom.canvas, ridge?.drawRidge);
  if (preview === 'machine' || preview === 'components') renderConsole();
  if (preview === 'machine') {
    const { mountMachine } = await import('./machine.js');
    dom.menuView.hidden = true;
    const setVista = (sceneId, title, theme) => {
      previewVista = { sceneId };
      dom.console.dataset.theme = theme;
      dom.canvas.setAttribute('aria-label', title);
      dom.sceneTitle.textContent = title;
      renderCanvas();
    };
    bindInputs(dom.buttons, mountMachine(dom.stageFrame, setVista));
  } else if (preview === 'components') {
    const { mountSampler } = await import('./sampler.js');
    dom.menuView.hidden = true;
    bindInputs(dom.buttons, mountSampler(dom.stageFrame));
  } else {
    try {
      const saved = JSON.parse(localStorage.getItem('neon-options'));
      settings.instant = saved?.instant === true;
      settings.reduced = saved?.reduced === true;
    } catch { /* Use defaults when storage is unavailable. */ }
    desk = createDesk({ viewer, render:renderConsole, restore, note:showDeckNote, field,
      status:document.getElementById('save-warning'), settings });
    await desk.init();
    // Mobile browser chrome and late font loads can move the selected row.
    const keepCursorVisible = () => {
      if (!dom.menuView.hidden) revealSelection(dom.menuList);
    };
    new ResizeObserver(keepCursorVisible).observe(dom.menuView);
    document.fonts.ready.then(keepCursorVisible);
    bindInputs(dom.buttons, dispatchAction);
  }
  media.addEventListener('change', syncMotion);
  syncMotion();
}

boot();
