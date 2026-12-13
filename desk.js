// Title, clerk and save menus share the console's normal selection list.
import { openShelf, begin, advance, snapshot, locationOf } from './cartridge.js';
import { createInitialState } from './engine.js';
import { defaults } from './addresses.js';
import { nextIndex } from './components.js';

const roman = ['I','II','III'];
const steps = { forward:-1, 'turn-left':-1, 'turn-right':1, 'turn-180':1 };
const stamp = time => new Date(time).toLocaleString(undefined,
  { month:'short', day:'numeric', hour:'numeric', minute:'2-digit' });
const row = (name, run, subtitle) => ({ name, run, subtitle, disabled:!run });

export function createDesk({ viewer, render, restore, note, field, status, settings }) {
  let shelf, book, slot, busy = false, pending = null, afterWrite = null;
  const home = () => !book;
  function screen(kind, title, items, hint, subtitle = '', cursor = 0) {
    return { id:'desk', kind, title, items, note:hint, subtitle, cursor:nextIndex(items,cursor) };
  }
  function push(...args) {
    viewer.push(screen(...args));
    render();
  }
  function back() {
    viewer.pop();
    render();
  }
  function confirm(title, message, action, label) {
    push('confirm',title,[row('Cancel',back),row(label,action)],message);
  }
  function warning(message) {
    status.hidden = !message;
    status.textContent = message;
  }

  // Coalesce rapid turns while a transaction runs. Each queued book already
  // contains every boundary event, even when several actions land in one frame.
  async function flush() {
    if (busy) return;
    busy = true;
    try {
      while (pending) {
        const latest = pending;
        await shelf.write(slot, latest);
        if (pending === latest) pending = null;
      }
      warning('');
    } catch (error) {
      afterWrite = null;
      warning(error.message || 'Progress unsaved. Try Save again.');
    } finally {
      busy = false;
    }
    if (afterWrite) {
      const action = afterWrite;
      afterWrite = null;
      pause(action);
    }
  }
  function changed(state, rings) {
    book = advance(book, snapshot(state, rings));
    pending = book;
    flush();
  }
  async function commit(index, candidate, done) {
    if (busy || pending) return note('Finishing your last save.');
    busy = true;
    try {
      await shelf.write(index, candidate);
    } catch (error) {
      warning(error.message || 'Could not write this save.');
      return;
    } finally {
      busy = false;
    }
    warning('');
    slot = index;
    book = candidate;
    done();
  }
  function save(type) {
    const quick = type === 'quick';
    const write = () => commit(slot, { ...book, [type]:{ ...book.current, time:Date.now() } }, () => {
      if (viewer.active.kind === 'confirm') back();
      note(quick ? 'Quick save complete.' : 'Adventure saved.');
    });
    if (!quick && book.manual) {
      confirm('Replace manual save?', locationOf(book.manual)+' · '+stamp(book.manual.time), write, 'Replace save');
    } else write();
  }
  function history(index) {
    const source = shelf.rows[index];
    const entry = (name, save) => {
      if (!save) return row(name,null,'Empty');
      const load = () => commit(index,{ ...source, current:{ ...save, time:Date.now() } }, () => restore(save,source.name));
      const run = save === source.current ? load : () =>
        confirm('Load this save?', 'This replaces Resume. Your separate saves stay intact.', load, 'Load save');
      return row(name,run,locationOf(save)+' · '+stamp(save.time));
    };
    push('history',source.name,[
      entry('Resume',source.current), entry('Manual save',source.manual), entry('Quick save',source.quick),
      ...roman.map((n,i) => entry('Auto '+n+(source.autos[i] ? ' · '+source.autos[i].event : ''),source.autos[i])),
    ],'ACT load · BACK cancel','Adventure '+roman[index]);
  }

  function clerk(index) {
    field.value = '';
    const sign = () => {
      const name = field.value.trim() || 'Adventurer';
      field.blur();
      const create = () => {
        const initial = snapshot(createInitialState(),defaults);
        commit(index,begin(name,initial),() => restore(initial,name));
      };
      const old = shelf.rows[index];
      if (old) {
        confirm('Replace '+old.name+'?', 'All six states will be erased. File export arrives in W4.3.', create,'Erase & begin');
      } else create();
    };
    push('clerk','Haven Registry',[row('Sign the ledger',sign)],
      'Tap to type · ACT sign · BACK cancel','The clerk turns the ledger toward you and offers a pen. “Name?”');
  }
  function slots(fresh) {
    const items = shelf.rows.map((b,i) => {
      const label = roman[i]+' · ';
      if (b?.locked) return row(label+'Protected',null,'Unreadable or newer save');
      if (fresh) return row(label+(b ? b.name : 'Empty'),() => clerk(i),
        b ? 'Occupied · replacement requires confirmation' : 'Begin here');
      return row(label+(b?.name ?? 'Empty'), b ? () => history(i) : null,b && locationOf(b.current));
    });
    const index = fresh ? shelf.rows.indexOf(null) :
      shelf.rows.reduce((best,b,i) => (b?.current?.time ?? 0) > (shelf.rows[best]?.current?.time ?? 0) ? i : best,0);
    push('slots',fresh ? 'New Game' : 'Continue',items,
      fresh && index < 0 ? 'Full shelf. Replacing an adventure erases its saves.' : 'ACT choose · BACK title',
      'Adventures on this device',Math.max(index,0));
  }
  function options() {
    const items = [
      row('Text speed',() => settings.toggleText(),settings.instant ? 'Instant' : 'Typewriter'),
      row('Motion',() => settings.toggleMotion(),settings.reduced ? 'Reduced' : 'Follow device'),
      row('Back',back),
    ];
    return screen('options','Options',items,'ACT change · BACK return','This device');
  }
  function title() {
    book = null;
    const has = shelf?.rows.some(b => b?.current);
    const space = shelf?.rows.some(b => !b?.locked);
    const items = [
      row('Continue',has ? () => slots(false) : null),
      row('New Game',space ? () => slots(true) : null),
      row('Options',() => { viewer.push(options()); render(); }),
    ];
    if (!shelf) items.unshift(row('Retry storage',() => location.reload()));
    const hint = shelf?.rows.some(b => b?.locked) ? 'Unreadable saves are protected.' : 'ACT select · ↑ ↓ choose';
    viewer.reset(screen('title','Neon Adventure',items,hint,'The World  ·  v0.5'));
    restore(null);
  }
  async function init() {
    try { shelf = await openShelf(); }
    catch { warning('Storage unavailable. Allow site data, then retry.'); }
    title();
  }
  function input(action, index) {
    const f = viewer.active;
    if (action in steps) {
      f.cursor = nextIndex(f.items,f.cursor,steps[action]);
      render();
    } else if (action === 'confirm') {
      const pick = index ?? f.cursor;
      const item = f.items[pick];
      if (!item?.run) return;
      f.cursor = pick;
      item.run();
      if (f.kind === 'options' && f === viewer.active) {
        f.items = options().items;
        render();
      }
    } else if (action === 'back' || action === 'menu') {
      if (f.kind !== 'title') back();
    } else if (action === 'look') {
      note(f.items[f.cursor]?.subtitle || f.note);
    }
  }
  function pause(action) {
    if (pending) { afterWrite = action; return flush(); }
    if (action === 'quick' || action === 'manual') return save(action);
    if (action === 'load') return history(slot);
    if (action === 'options') { viewer.push(options()); return render(); }
    if (action === 'title') return title();
  }
  return { home, init, input, pause, changed, name:() => book?.name,
    blocked:() => Boolean(afterWrite) || (busy && !pending) };
}
