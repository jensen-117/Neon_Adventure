import { commandBox, nextIndex, panel, textBlock } from './components.js';

const foes = [
  ['Crownwing', 86], ['Kite A', 18], ['Kite B', 18], ['Sky crab', 25],
];
const party = [['Pip', 36], ['Marn', 44]];
const commands = ['Fight', 'Defend', 'Pouch'].map(name => ({name}));

export function newBattle() {
  return { phase: 'party', hero: 0, command: 0, target: 0, orders: [null, null] };
}

export function orderInput(b, action, step, pick) {
  if (action === 'back') {
    if (b.phase === 'party') return 'exit';
    b.phase = b.phase === 'target' ? 'command' : 'party';
    return;
  }
  const act = action === 'confirm';
  if (b.phase === 'ready') {
    if (act) return b.orders.some(order => order.command === 0 && order.target === 0) ? 'win' : 'loss';
    return;
  }
  if (b.phase === 'party') {
    if (step || pick != null) b.hero = pick ?? nextIndex(party, b.hero, step);
    if (act) {
      b.command = b.orders[b.hero]?.command ?? 0;
      b.phase = 'command';
    }
    return;
  }
  if (b.phase === 'command') {
    b.command = pick ?? nextIndex(commands, b.command, step);
    if (!act) return;
    if (b.command === 0) {
      b.phase = 'target';
      b.target = b.orders[b.hero]?.target ?? 0;
      return;
    }
  } else {
    if (pick != null) b.target = pick;
    else if (step) b.target ^= (action === 'turn-left' || action === 'turn-right') ? 1 : 2;
    if (!act) return;
  }
  b.orders[b.hero] = { command: b.command, target: b.command === 0 ? b.target : null };
  b.phase = b.orders.every(Boolean) ? 'ready' : 'party';
  if (b.phase === 'party') b.hero = 1 - b.hero;
}

function formation(units, selected, orders, onPick) {
  const line = document.createElement('div');
  line.className = 'formation';
  units.forEach(([name, hp], i) => {
    const button = document.createElement('button');
    const order = orders?.[i];
    button.disabled = selected === null;
    button.classList.toggle('aimed', i === selected);
    button.textContent = (order ? '★ ' : '') + name;
    const stats = document.createElement('small');
    stats.textContent = hp + '/' + hp + ' HP';
    button.append(stats);
    if (order) {
      const label = document.createElement('small');
      label.textContent = order.command === 0 ? '→ ' + foes[order.target][0] : order.command === 1 ? 'Defend' : 'Use tonic';
      button.append(label);
    }
    button.onclick = () => onPick(i);
    line.append(button);
  });
  return line;
}

export function battlePanel(b, onPick) {
  const body = document.createElement('div');
  body.className = 'field';
  body.append(formation(foes, b.phase === 'target' ? b.target : null, null, onPick));
  const center = document.createElement('div');
  center.className = 'orders';
  const hints = {
    party: 'Select an adventurer',
    target: 'Choose a target',
    ready: 'Orders ready\nACT to fight · BACK to revise',
  };
  if (b.phase === 'command') {
    center.append(commandBox({items:commands, cursor:b.command, onPick}),
      textBlock([party[b.hero][0]+'\n', ['Pick a foe', 'Stand guard', 'Use a tonic'][b.command]]));
  } else center.append(textBlock(hints[b.phase]));
  const heroes = formation(party, b.phase === "party" ? b.hero : null, b.orders, onPick);
  if (b.phase !== "ready") heroes.children[b.hero].classList.add("acting");
  body.append(center, heroes);
  const box = panel({ title: 'Skirmish · High Roost', body });
  box.classList.add('battle-panel');
  return box;
}
