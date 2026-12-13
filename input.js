const keys = new Map(Object.entries({
  ArrowUp: 'forward', w: 'forward',
  ArrowLeft: 'turn-left', a: 'turn-left',
  ArrowRight: 'turn-right', d: 'turn-right',
  ArrowDown: 'turn-180', s: 'turn-180',
  Enter: 'confirm', ' ': 'confirm',
  Escape: 'back', Backspace: 'back',
  x: 'look', y: 'use', i: 'pack', c: 'self', p: 'menu', m: 'map',
}));

export function keyAction(event) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
  return keys.get(event.key) ?? keys.get(event.key.toLowerCase());
}

export function bindInputs(buttons, dispatch) {
  const deck = new Map();
  for (const button of buttons) {
    const action = button.dataset.action;
    deck.set(action, button);
    button.addEventListener('click', () => dispatch(action));
  }

  window.addEventListener('keydown', event => {
    if (event.target instanceof HTMLTextAreaElement) {
      if (event.isComposing || event.key !== 'Escape') return;
      event.target.blur();
    }
    if (event.target instanceof HTMLInputElement) {
      if (event.isComposing || !['Enter','Escape'].includes(event.key)) return;
      event.target.blur();
    }
    const action = keyAction(event);
    if (!action) return;
    event.preventDefault();
    // One press cannot confirm both sides of a transition.
    if (event.repeat) return;
    const button = deck.get(action);
    button.classList.add('is-pressed');
    window.setTimeout(() => button.classList.remove('is-pressed'), 120);
    dispatch(action);
  });
}
