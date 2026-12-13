/**
 * Neon Adventure — Console UI Controller (v0.1)
 * Connects tactile 1-bit mechanical buttons & keyboard input to engine.js,
 * drives the upright-orbit compass dial, 2-bit CP437 block-art viewport,
 * Bayer dither-dissolve, 1-bit invert flashes, scanline tear, and text juice.
 */

import {
  createInitialState,
  DIRECTION_VECTORS,
  getCurrentBiome,
  inspectSurroundings,
  moveForward,
  turn180,
  turnLeft,
  turnRight,
} from './engine.js';

const MAX_LOG_ENTRIES = 60;
const TYPEWRITER_MS = 14;

const dom = {
  console: document.getElementById('console'),
  screen: document.getElementById('screen'),
  ditherVeil: document.getElementById('dither-veil'),
  biomeName: document.getElementById('biome-name'),
  coordsReadout: document.getElementById('coords-readout'),
  asciiArt: document.getElementById('ascii-art'),
  compassDial: document.getElementById('compass-dial'),
  compassLabel: document.getElementById('compass-aria-label'),
  cardinalGroups: Array.from(document.querySelectorAll('.compass-cardinal-group')),
  stage: document.getElementById('stage'),
  log: document.getElementById('log'),
  buttons: Array.from(document.querySelectorAll('[data-action]')),
};

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let state = createInitialState();
let dialAngle = 0; // Unbounded cumulative degrees so turns never snap backward across 360°
let activeTypewriter = null;
let lastStepIndex = -1;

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

/**
 * Renders 2-bit CP437 block art safely, highlighting {{...}} spans in the biome accent.
 */
function renderAsciiArt(template) {
  dom.asciiArt.textContent = '';
  const parts = template.split(/(\{\{.*?\}\})/g);
  for (const part of parts) {
    if (!part) continue;
    if (part.startsWith('{{') && part.endsWith('}}')) {
      const span = document.createElement('span');
      span.className = 'ascii-accent';
      span.textContent = part.slice(2, -2);
      dom.asciiArt.appendChild(span);
    } else {
      dom.asciiArt.appendChild(document.createTextNode(part));
    }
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

/**
 * Appends a structured line to the scrolling monospace stage.
 * segments: Array<string | { text: string, className?: string }>
 */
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

function renderHeader({ biomeChanged = false } = {}) {
  const biome = getCurrentBiome(state);
  const dirLabel = DIRECTION_VECTORS[state.facing].label;

  dom.console.dataset.theme = biome.theme;
  dom.biomeName.textContent = biome.name;
  dom.coordsReadout.textContent = `${state.x},${state.y}`;
  renderAsciiArt(biome.ascii);

  if (biomeChanged) {
    triggerOneShot(dom.ditherVeil, 'is-dissolving');
    triggerOneShot(dom.screen, 'fx-invert-pulse');
    triggerOneShot(dom.asciiArt, 'fx-tear');
  }

  // Rotate dial so active facing orbits smoothly to 12 o'clock while glyphs stay upright
  dom.compassDial.style.setProperty('--dial-angle', `${dialAngle}deg`);
  dom.compassLabel.textContent = `Facing ${dirLabel}`;

  for (const group of dom.cardinalGroups) {
    group.classList.toggle('is-active', group.dataset.cardinal === state.facing);
  }
}

function handleForward() {
  const result = moveForward(state);
  state = result.state;
  renderHeader({ biomeChanged: result.biomeChanged });

  if (result.blocked) {
    triggerOneShot(dom.screen, 'fx-invert-flash');
    triggerOneShot(dom.screen, 'fx-shake');
    appendLog({
      prefix: '!',
      variant: 'blocked',
      typewriter: false,
      shake: true,
      segments: [
        { text: 'SEALED', className: 'fx-danger-badge' },
        ` Perimeter wall to the ${result.directionLabel}.`,
      ],
    });
    return;
  }

  const biome = getCurrentBiome(state);
  if (result.biomeChanged) {
    lastStepIndex = -1;
    appendRule(`${biome.code} // ${biome.name}`);
    appendLog({
      prefix: '»',
      variant: 'biome',
      segments: [
        `${biome.enterText} `,
        { text: biome.enterKeyword, className: 'fx-badge' },
        ' ',
        { text: `[${state.x},${state.y}]`, className: 'fx-dim' },
      ],
    });
    return;
  }

  let lineIdx = (result.tile.flavorIndex + state.stepCount) % biome.stepLines.length;
  if (lineIdx === lastStepIndex && biome.stepLines.length > 1) {
    lineIdx = (lineIdx + 1) % biome.stepLines.length;
  }
  lastStepIndex = lineIdx;
  const line = biome.stepLines[lineIdx];

  appendLog({
    prefix: '>',
    segments: [
      line.text,
      { text: line.eerie, className: 'fx-tremor' },
      line.tail,
      ' ',
      { text: `[${state.x},${state.y}]`, className: 'fx-dim' },
    ],
  });
}

function handleTurn(turnFn, dialDelta) {
  const result = turnFn(state);
  state = result.state;
  dialAngle += dialDelta;
  renderHeader();

  const verb =
    result.deltaDeg === 180
      ? 'About-face.'
      : result.deltaDeg < 0
        ? 'Turned left.'
        : 'Turned right.';

  appendLog({
    prefix: '·',
    variant: 'system',
    typewriter: false,
    segments: [
      `${verb} Facing `,
      { text: result.directionLabel.toUpperCase(), className: 'fx-highlight' },
      '.',
    ],
  });
}

function handleConfirm() {
  const info = inspectSurroundings(state);
  const tagClass =
    info.aheadStatus === 'wall'
      ? 'fx-danger-badge'
      : info.aheadStatus === 'threshold'
        ? 'fx-badge'
        : 'fx-ink-badge';

  appendLog({
    prefix: '◆',
    segments: [
      { text: `${info.tile.x},${info.tile.y} ${info.facingLabel.toUpperCase()}`, className: tagClass },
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
  'turn-left': () => handleTurn(turnLeft, 90),
  'turn-right': () => handleTurn(turnRight, -90),
  'turn-180': () => handleTurn(turn180, -180),
  confirm: handleConfirm,
  menu: () => handleUtilityStub('MENU', 'System menu offline — reserved for Beat 1.'),
  back: () => handleUtilityStub('BACK', 'Nothing open to cancel.'),
  map: () => handleUtilityStub('MAP', `Cartographer offline. Grid [${state.x},${state.y}].`),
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

function boot() {
  renderHeader();
  bindInputs();

  const biome = getCurrentBiome(state);
  appendRule('NEON-88 // v0.1');
  appendLog({
    prefix: '>',
    segments: [
      'Signal locked in ',
      { text: biome.name, className: 'fx-badge' },
      ', facing ',
      { text: DIRECTION_VECTORS[state.facing].label.toUpperCase(), className: 'fx-highlight' },
      '. Walk the 5×5 grid to feel the ',
      { text: 'static', className: 'fx-tremor' },
      ' between sectors.',
    ],
  });
}

boot();
