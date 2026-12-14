import { REEL_MS } from './aperture.js';
import { RINGS, catalog, defaults, parseAddress, spin, suites, turnRing, worldSize } from './addresses.js';

// The dial remembers adjustments separately from actual crossings. The engine owns history.
export function createGate(host, dispatch, reducedMotion, visitedKeys) {
  let last = { ...defaults };

  let angle = 0;
  const dial = document.createElement('section');
  dial.className = 'dial';
  dial.hidden = true;
  dial.setAttribute('aria-label', 'Rune Gate');
  dial.innerHTML = `
    <div class="dial-top"><span></span><span></span></div>
    <h2 aria-live="polite"></h2>
    <div class="rings"></div>
    <div class="omen"></div>
    <button class="cross">Cross</button>
    <div class="dial-help">ACT list · LOOK hint · USE spin</div>`;
  host.append(dial);
  const rings = dial.querySelector('.rings');
  const title = dial.querySelector('h2');
  const cross = dial.querySelector('.cross');
  const omen = dial.querySelector('.omen');
  cross.onclick = () => dispatch('confirm', 3);
  const rows = RINGS.map((name, index) => {
    const row = document.createElement('div');
    row.className = 'ring';
    row.innerHTML = `<button aria-label="Previous ${name}">◀</button>
      <button class="word"><small>${['I','II','III'][index]} · ${name}</small><b></b></button>
      <button aria-label="Next ${name}">▶</button>`;
    const actions = ['turn-left', 'confirm', 'turn-right'];
    Array.from(row.children).forEach((btn, i) => btn.onclick = () => dispatch(actions[i], index));
    rings.append(row);
    return row;
  });

  function open(biome) {
    return { id:'dial', biome, address:parseAddress(last[biome.id]), cursor:0 };
  }

  function render(frame) {
    dial.hidden = frame.id !== 'dial';
    if (dial.hidden) return;
    const { biome, address, cursor } = frame;
    const keys = catalog[biome.id];
    const visited = visitedKeys();
    const count = keys.filter(key => visited.has(key)).length;
    dial.querySelector('.dial-top span').textContent = biome.name;
    dial.querySelector('.dial-top span:last-child').textContent = (100*count/keys.length).toFixed(2) + '% discovered';
    if (title.textContent !== address.name) title.textContent = address.name;
    rows.forEach((row, i) => {
      row.querySelector('b').textContent = address.words[i].name;
      row.classList.toggle('selected', cursor === i);
      row.querySelector('.word').setAttribute('aria-current', String(cursor === i));
    });
    cross.classList.toggle('selected', cursor === 3);
    cross.textContent = visited.has(address.key) ? 'Cross again' : 'Cross';
    omen.textContent = cursor < 3 ? address.words[cursor].hint : 'ACT to cross · BACK to choose a biome';
  }

  function tune(frame, address, motion) {
    const before = frame.address;
    frame.address = address;
    frame.spinning = motion === 'spin';
    last = { ...last, [frame.biome.id]:address.key };
    if (reducedMotion.matches) return;
    angle += motion === 'spin' ? Math.PI * 0.87 : motion * Math.PI / 9;
    rows.forEach((row, i) => {
      if (motion !== 'spin' && before.words[i] === address.words[i]) return;
      const cap = row.querySelector('b');
      cap.getAnimations().forEach(anim => anim.cancel());
      const reel = motion === 'spin';
      const distance = reel ? '0, -110%' : (-motion * 100) + '%, 0';
      cap.animate([{transform:'translate('+distance+')',opacity:0.1}, {transform:'none',opacity:1}],
        { duration:reel ? REEL_MS : 120, iterations:reel ? i+2 : 1, easing:'ease-out' });
    });
  }

  function input(frame, action, index) {
    if (action === 'back' || action === 'menu') return 'close';
    if (action === 'use') {
      const key = spin(catalog[frame.biome.id], frame.address.key, visitedKeys());
      frame.cursor = 0;
      tune(frame, parseAddress(key), 'spin');
    } else if (action === 'forward' || action === 'turn-180') {
      frame.cursor = (frame.cursor + (action === 'forward' ? 3 : 1)) % 4;
    } else {
      frame.cursor = index ?? frame.cursor;
      if (action === 'confirm') return frame.cursor === 3 ? 'cross' : 'list';
      if (action === 'look') return 'inspect';
      if (frame.cursor < 3 && (action === 'turn-left' || action === 'turn-right')) {
        const step = action === 'turn-left' ? -1 : 1;
        tune(frame, turnRing(frame.address, frame.cursor, step), step);
      }
    }
  }

  function list(frame) {
    const ring = frame.cursor;
    const items = suites[frame.biome.id][ring];
    return { id:'words', ring, items, cursor:items.indexOf(frame.address.words[ring]) };
  }

  function choose(frame, choice) {
    const keys = frame.address.key.split('/');
    keys[choice.ring+1] = choice.items[choice.cursor].id;
    tune(frame, parseAddress(keys.join('/')), 1);
  }

  function stats() {
    const visited = visitedKeys();
    return `World · ${(100*visited.size/worldSize).toFixed(2)}% discovered`;
  }
  function attune(biome,key) {
    const frame = open(biome);
    tune(frame,parseAddress(key),1);
    frame.cursor = 3;
    return frame;
  }
  return { open, render, input, list, choose, stats, attune,
    choices: () => last,
    restore: choices => { last = { ...choices }; angle = 0; },
    angle: () => angle };
}
