// Controlled DOM components. Cursor, quantity and scroll history belong to the screen.
function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

export function panel({ title, body, footer, active = true }) {
  const box = element('section', 'panel');
  box.classList.toggle('is-active', active);
  if (title) box.append(element('h2', 'panel-title', title));
  const content = element('div', 'panel-body');
  content.append(body);
  box.append(content);
  if (footer) box.append(footer);
  return box;
}

// Accept prose and highlighted runs without parsing authored HTML.
export function textBlock(segments, tag = 'p') {
  const block = element(tag, 'text-block');
  for (const part of Array.isArray(segments) ? segments : [segments]) {
    if (typeof part === 'string') block.append(part);
    else block.append(element('span', part.className ?? '', part.text));
  }
  return block;
}

export function nextIndex(items, cursor, step = 0) {
  if (!items.length) return -1;
  const direction = step < 0 ? -1 : 1;
  let index = cursor + step;
  for (let n = 0; n < items.length; n++, index += direction) {
    const i = ((index % items.length) + items.length) % items.length;
    if (!items[i].disabled) return i;
  }
  return -1;
}

// A muted Haven door still has a story. Only disabled entries block selection.
export function selectionList({ items, cursor, onPick, empty = 'Nothing here.' }) {
  const list = element('ul', 'menu-list');
  const selected = nextIndex(items, cursor);
  if (!items.length) list.append(element('li', 'list-empty', empty));
  items.forEach((item, index) => {
    const li = document.createElement('li');
    const btn = element('button', 'menu-item');
    btn.type = 'button';
    btn.disabled = Boolean(item.disabled);
    btn.classList.toggle('is-selected', index === selected);
    btn.classList.toggle('is-muted', item.available === false);
    btn.setAttribute('aria-current', String(index === selected));
    const marker = element('span', 'menu-cursor', index === selected ? '▶' : '');
    marker.setAttribute('aria-hidden', 'true');
    btn.append(marker);
    if (item.runeColor) {
      const swatch = element('span', 'menu-swatch');
      swatch.style.backgroundColor = item.runeColor;
      btn.append(swatch);
    }
    const body = element('span', 'menu-item-body');
    body.append(element('span', 'menu-item-name', item.name.toUpperCase()));
    if (item.subtitle) body.append(element('span', 'menu-item-sub', item.subtitle));
    btn.append(body);
    if (item.value != null) btn.append(element('span', 'item-value', item.value));
    btn.addEventListener('click', () => onPick(index));
    li.append(btn);
    list.append(li);
  });
  return list;
}

export function choiceStrip(options) {
  const strip = selectionList(options);
  strip.classList.add('choice-strip');
  return strip;
}

export function commandBox(options) {
  const commands = selectionList(options);
  commands.classList.add('command-box');
  return commands;
}

// Call after mounting. Scroll only this pane, never the phone's document.
export function revealSelection(container) {
  const selected = container.querySelector('.is-selected');
  if (!selected) return;
  const row = selected.getBoundingClientRect();
  const box = container.getBoundingClientRect();
  if (row.bottom > box.bottom) container.scrollTop += row.bottom - box.bottom + 4;
  else if (row.top < box.top) container.scrollTop += row.top - box.top - 4;
  if (row.right > box.right) container.scrollLeft += row.right - box.right + 4;
  else if (row.left < box.left) container.scrollLeft += row.left - box.left - 4;
}

export function valueField(label, value) {
  const field = element('div', 'value-field');
  field.append(element('span', 'value-label', label), element('b', 'value-number', value));
  return field;
}

export function resultList(rows) {
  const list = element('ul', 'result-list');
  for (const [label, value] of rows) {
    const row = document.createElement('li');
    row.append(valueField(label, value));
    list.append(row);
  }
  return list;
}

export function counter({ value, min = 1, max, onChange, unitPrice, unit = 'g' }) {
  const field = element('div', 'counter');
  const output = element('output', 'quantity');
  function adjust(step, label) {
    const button = element('button', 'adjust', step > 0 ? '+' : '−');
    button.type = 'button';
    button.setAttribute('aria-label', label);
    button.disabled = step > 0 ? value >= max : value <= min;
    button.addEventListener('click', () => onChange(value + step));
    return button;
  }
  output.textContent = String(value).padStart(2, '0');
  field.append(adjust(-1, 'Decrease'), output, adjust(1, 'Increase'));
  if (unitPrice != null) field.append(valueField('Total', value * unitPrice + unit));
  return field;
}
