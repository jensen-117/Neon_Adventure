// Title, clerk and save menus share the console's normal selection list.
import { download, unpack } from './transfer.js';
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
  async function commit(index, candidate, done, exchange = false) {
    if (busy || pending) return note('Finishing your last save.');
    busy = true;
    try {
      await shelf.write(index, candidate, exchange);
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
        commit(index,begin(name,initial),() => restore(initial,name),true);
      };
      const old = shelf.rows[index];
      if (old) {
        confirm('Replace '+old.name+'?', 'Replaces all saves and updates the recovery copy. Export first to keep a file.', create,'Erase & begin');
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
      fresh && index < 0 ? 'Full shelf. Export before replacing.' : 'ACT choose · BACK title',
      'Adventures on this device',Math.max(index,0));
  }
  function describe(b) {
    return locationOf(b.current)+' · '+stamp(b.current.time);
  }
  function exportBook(b) {
    try {
      download(b);
      note('Download requested. Check your files for '+b.name+'.');
    } catch (error) {
      note(error.message || 'Cannot create an adventure file.');
    }
  }
  function exportsMenu() {
    push('slots','Export Adventure',shelf.rows.map((b,i) =>
      row(roman[i]+' · '+(b?.name ?? (b ? 'Protected' : 'Empty')),
        b?.current ? () => exportBook(b) : null, b?.current && describe(b))),
      'ACT download · BACK cancel','One file includes all saves.');
  }
  function replace(index, candidate, recovery = false) {
    const old = shelf.rows[index];
    const install = () => {
      // A second loaded copy may diverge without sharing its adventure ID.
      const duplicate = shelf.rows.some((b,i) => i !== index && b?.id === candidate.id);
      const copy = duplicate ? { ...candidate,id:crypto.randomUUID() } : candidate;
      commit(index,copy,() => restore(copy.current,copy.name),true);
    };
    if (recovery) {
      confirm('Restore slot '+roman[index]+'?', old ? 'Swap '+old.name+' with '+candidate.name+'?' :
        'Return '+candidate.name+' to this slot?',install,'Restore & play');
    } else if (old) {
      confirm('Replace '+old.name+'?', 'Slot '+roman[index]+' · '+candidate.name+
        ' replaces all saves. '+old.name+' becomes the only recovery copy.',install,'Replace & play');
    } else install();
  }
  function destinations(candidate) {
    const items = shelf.rows.map((b,i) => {
      if (b?.locked) return row(roman[i]+' · Protected',null);
      return row(roman[i]+' · '+(b?.name ?? 'Empty'), () => replace(i,candidate),
        b ? (b.id === candidate.id ? 'Same adventure · ' : '')+describe(b) : 'Import & play');
    });
    push('slots','Import '+candidate.name,items,'Choose a slot · BACK cancel',
      'Occupied slots ask before replacing.',Math.max(0,shelf.rows.indexOf(null)));
  }
  function pickFile() {
    const picker = document.createElement('input');
    picker.type = 'file';
    picker.accept = '.json,application/json';
    picker.hidden = true;
    document.body.append(picker);
    picker.oncancel = () => picker.remove();
    picker.onchange = async () => {
      const file = picker.files[0];
      picker.remove();
      if (!file) return;
      busy = true;
      try {
        const b = await unpack(file);
        const count = 1 + Number(Boolean(b.manual)) + Number(Boolean(b.quick)) + b.autos.length;
        push('import',b.name,[row('Choose slot',() => destinations(b),describe(b)),row('Cancel',back)],
          count+' saved '+(count === 1 ? 'state' : 'states')+' · BACK cancel',
          'Import Adventure · '+(b.current.state.stack.length ? b.current.state.address.name : 'Haven'));
      } catch (error) {
        push('import','Import failed',[row('Back',back)],error.message);
      } finally { busy = false; }
    };
    picker.click();
  }

  function manage() {
    const items = shelf.rows.map((b,i) => {
      const backup = shelf.backups[i];
      const label = roman[i]+' · '+(b?.name ?? (b ? 'Protected' : 'Empty'));
      const actions = [row('Back',back)];
      if (b?.current) {
        actions.push(row('Export Adventure',() => exportBook(b)));
        actions.push(row('Unload',() => confirm('Unload '+b.name+'?',
          'This replaces the previous recovery copy. Export first to keep a file.',
          () => commit(i,null,title,true),'Unload adventure')));
      }
      if (backup?.current) {
        actions.push(row('Export recovery',() => exportBook(backup),backup.name));
        if (!b?.locked) actions.push(row('Restore '+backup.name,
          () => replace(i,backup,true),describe(backup)));
      }
      return row(label,actions.length > 1 ? () => push('manage',label,actions,
        'One recovery copy per slot.','Save management') : null,
        backup?.current ? 'Recovery · '+backup.name : b?.locked ? 'Unreadable or newer save' : '');
    });
    push('slots','Manage saves',items.concat(row('Back',back)),'BACK options','Export before unloading.');
  }
  function options() {
    const items = [
      row('Text speed',() => settings.toggleText(),settings.instant ? 'Instant' : 'Typewriter'),
      row('Motion',() => settings.toggleMotion(),settings.reduced ? 'Reduced' : 'Follow device'),
      row('Compass orientation',() => settings.toggleOrientation(),settings.northUp ? 'North up' : 'Rotating'),
      row('Local chart',() => settings.toggleChart(),settings.localChartOn ? 'On' : 'Off · Classic compass'),
      row('Back',back),
    ];
    if (home() && shelf) items.splice(items.length-1,0,row('Manage saves',manage));
    return screen('options','Options',items,'ACT change · BACK return','This device');
  }
  function title() {
    book = null;
    const has = shelf?.rows.some(b => b?.current);
    const space = shelf?.rows.some(b => !b?.locked);
    const items = [
      row('Continue',has ? () => slots(false) : null),
      row('New Game',space ? () => slots(true) : null),
      row('Import Adventure',space ? pickFile : null),
      row('Export Adventure',has ? exportsMenu : null),
      row('Options',() => { viewer.push(options()); render(); }),
    ];
    if (!shelf) items.unshift(row('Retry storage',() => location.reload()));
    const hint = shelf?.rows.some(b => b?.locked) ? 'Unreadable saves are protected.' : 'ACT select · ↑ ↓ choose';
    viewer.reset(screen('title','Neon Adventure',items,hint,'Wilderness  ·  v0.6 D5d'));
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
    // Keep file actions on the user's click, even if a device write failed.
    if (action === 'export') return exportBook(book);
    if (action === 'import') {
      if (pending) return note('Save pending. Export first if storage failed.');
      return pickFile();
    }
    if (pending) { afterWrite = action; return flush(); }
    if (action === 'quick' || action === 'manual') return save(action);
    if (action === 'load') return history(slot);
    if (action === 'options') { viewer.push(options()); return render(); }
    if (action === 'title') return title();
  }
  return { home, init, input, pause, changed, name:() => book?.name,
    blocked:() => Boolean(afterWrite) || (busy && !pending) };
}
