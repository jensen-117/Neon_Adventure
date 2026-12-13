/**
 * Neon Adventure — Console UI Controller (Beat 0)
 * Connects tactile buttons & keyboard input to the headless engine,
 * drives the rotating compass dial, biome palette swaps, and stage text juice.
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

const THEME_META_COLORS = {
  sector_cyan: '#050a0e',
  sector_amber: '#0e0904',
};

const dom = {
  console: document.getElementById('console'),
  screen: document.getElementById('screen'),
  biomeName: document.getElementById('biome-name'),
  coordsReadout: document.getElementById('coords-readout'),
  asciiArt: document.getElementById('ascii-art'),
  compassDial: document.getElementById('compass-dial'),
  compassLabel: document.getElementById('compass-aria-label'),
  cardinals: Array.from(document.querySelectorAll('.compass-cardinal')),
  stage: document.getElementById('stage'),
  log: document.getElementById('log'),
  themeMeta: document.querySelector('meta[name="theme-color"]'),
  buttons: Array.from(document.querySelectorAll('[data-action]')),
};

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let state = createInitialState();
let dialAngle = 0; // Unbounded cumulative degrees so turns never snap backward across 360°
let activeTypewriter = null;
let lastStepLine = '';

function flushActiveTypewriter() {
  if (!activeTypewriter) return;
  activeTypewriter.finish();
  activeTypewriter = null;
}

function scrollStageToBottom() {
  dom.stage.scrollTop = dom.stage.scrollHeight;
}

function triggerShake(el) {
  if (!el || prefersReducedMotion.matches) return;
  el.classList.remove('fx-shake');
  // Force reflow so rapid consecutive wall bumps re-trigger the shake cleanly
  void el.offsetWidth;
  el.classList.add('fx-shake');
  el.addEventListener(
    'animationend',
    () => el.classList.remove('fx-shake'),
    { once: true }
  );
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

  while (dom.log.children.length > MAX_LOG_ENTRIES) {
    dom.log.firstElementChild.remove();
  }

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

    // Flatten into character steps with per-segment class hooks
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
      // Advance 2 characters per tick for brisk, punchy arcade pacing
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
    triggerShake(entry);
  }

  scrollStageToBottom();
}

function renderHeader() {
  const biome = getCurrentBiome(state);
  const dirLabel = DIRECTION_VECTORS[state.facing].label;

  // Swap biome theme palette across the entire console
  if (dom.console.dataset.theme !== biome.theme) {
    dom.console.dataset.theme = biome.theme;
    if (dom.themeMeta && THEME_META_COLORS[biome.theme]) {
      dom.themeMeta.setAttribute('content', THEME_META_COLORS[biome.theme]);
    }
  }

  dom.biomeName.textContent = biome.name;
  dom.coordsReadout.textContent = `[${state.x},${state.y}]`;
  dom.asciiArt.textContent = biome.ascii;

  // Rotate compass dial so active facing always sits at 12 o'clock
  dom.compassDial.style.setProperty('--dial-angle', `${dialAngle}deg`);
  dom.compassLabel.textContent = `Facing ${dirLabel}`;

  for (const el of dom.cardinals) {
    el.classList.toggle('is-active', el.dataset.cardinal === state.facing);
  }
}

function handleForward() {
  const result = moveForward(state);
  state = result.state;
  renderHeader();

  if (result.blocked) {
    triggerShake(dom.screen);
    appendLog({
      prefix: '!',
      variant: 'blocked',
      typewriter: false,
      shake: true,
      segments: [
        'Sector boundary to the ',
        { text: result.directionLabel, className: 'fx-danger' },
        '. Path sealed.',
      ],
    });
    return;
  }

  const biome = getCurrentBiome(state);
  if (result.biomeChanged) {
    appendLog({
      prefix: '»',
      variant: 'biome',
      segments: [
        biome.enterText,
        ' ',
        { text: `[${state.x},${state.y}]`, className: 'fx-glow' },
      ],
    });
    return;
  }

  let lineIdx = (result.tile.flavorIndex + state.stepCount) % biome.stepLines.length;
  let stepText = biome.stepLines[lineIdx];
  if (stepText === lastStepLine && biome.stepLines.length > 1) {
    stepText = biome.stepLines[(lineIdx + 1) % biome.stepLines.length];
  }
  lastStepLine = stepText;

  appendLog({
    prefix: '>',
    segments: [
      stepText,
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
      { text: result.directionLabel, className: 'fx-highlight' },
      '.',
    ],
  });
}

function handleConfirm() {
  const info = inspectSurroundings(state);
  appendLog({
    prefix: '◆',
    segments: [
      { text: `[${info.tile.x},${info.tile.y} · ${info.facingLabel}] `, className: 'fx-highlight' },
      info.summary,
    ],
  });
}

function handleUtilityStub(label, detail) {
  appendLog({
    prefix: '#',
    variant: 'system',
    typewriter: false,
    segments: [
      { text: `[${label}] `, className: 'fx-highlight' },
      detail,
    ],
  });
}

const ACTIONS = {
  forward: handleForward,
  'turn-left': () => handleTurn(turnLeft, 90),
  'turn-right': () => handleTurn(turnRight, -90),
  'turn-180': () => handleTurn(turn180, -180),
  confirm: handleConfirm,
  menu: () => handleUtilityStub('MENU', 'System menu offline — reserved for upcoming beats.'),
  back: () => handleUtilityStub('BACK', 'Nothing open to cancel.'),
  map: () => handleUtilityStub('MAP', `Local grid scanner offline. Position [${state.x},${state.y}].`),
  blank: () => handleUtilityStub('SLOT', 'Unclaimed hardware key.'),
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
    // Prevent arrow/space scrolling the outer viewport while using keyboard controls
    event.preventDefault();
    dispatchAction(action, { fromKeyboard: true });
  });
}

function boot() {
  renderHeader();
  bindInputs();

  const biome = getCurrentBiome(state);
  appendLog({
    prefix: '»',
    variant: 'system',
    typewriter: false,
    segments: [
      { text: 'NEON ADVENTURE // BEAT 0', className: 'fx-glow' },
      ' — Console shell online.',
    ],
  });
  appendLog({
    prefix: '>',
    segments: [
      'You stand in the ',
      { text: biome.name, className: 'fx-highlight' },
      ' facing ',
      { text: DIRECTION_VECTORS[state.facing].label, className: 'fx-highlight' },
      '. Walk the 5×5 grid to test the compass and sector shifts.',
    ],
  });
}

boot();
