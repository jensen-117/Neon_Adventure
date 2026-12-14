import {isMarsh,marshClosed,marshDetails,marshLegend,mire,footing} from '../marsh-sites.js';
import {isGrove,forestDetails,curtain,melody} from '../forest-sites.js';
import {objectAt} from '../interactions.js';
import {residents} from '../camp.js';
import {activity,isCamp,isBurrow} from '../dressing.js';
import {isTree,submerged,treeState} from '../cypress.js';
import {parseAddress,defaults} from '../addresses.js';
import {coordinate,discoveries} from '../atlas.js';
import {interaction,interact,CARDINALS,DIRECTION_VECTORS,createInitialState,deployToBiome,enterPoiOrDeeper,
  getActiveFrame,getFrameTitle,getPoi,getViewportScene,moveForward,
  turnLeft,turnRight,turn180} from '../engine.js';
import {capacity,progress,routes,solid,survey} from '../passages.js';
import {travelLog} from '../travel-log.js';
import {createVistaRenderer} from '../vistas.js';

const $=id=>document.getElementById(id);
const trips={
  prairie:'plains/sunlit/grassy/prairie@5,1/1',
  camp:defaults.plains+'@4,3/1',
  bayou:defaults.swamp,
  tree:defaults.swamp+'@5,2/1',
};
// Real addresses, including a quiet visit and a regional crossover for each.
const samples=[
  ['Warrens','plains/sunlit/grassy/prairie@6,3/1'],
  ['Warrens','plains/sunlit/grassy/prairie@5,1/1'],
  ['Warrens','plains/sunlit/grassy/prairie@7,5/1'],
  ['Camp','plains/sunlit/grassy/pasture@0,1/1'],
  ['Camp','plains/sunlit/grassy/prairie@8,1/1'],
  ['Camp','plains/golden/rolling/prairie@4,3/1'],
  ['Forest Warrens',defaults.forest+'@2,0/1'],
  ['The Double Echo','forest/verdant/canopied/grove@3,1/1'],
  ['The White Hares','plains/sunlit/tufted/flats@4,9/1'],
];
const arrows={N:'▲',E:'▶',S:'▼',W:'◀'};
const paint=createVistaRenderer(document.querySelector('canvas'));
const frame=()=>getActiveFrame(state);
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
let tick=0;
function draw(f) {
  paint(getViewportScene(state),36*CARDINALS.indexOf(f.facing),f.stepCount,reduced.matches?0:tick);
}
let state,narrator,origin,choice;
function closeChoice() {
  choice=null;
  $('choices').replaceChildren();
  for(const b of document.querySelectorAll('.pad button')) b.disabled=false;
}
const text=entry=>entry.segments.map(s=>s.text??s).join('');

// Take a legitimate route to the selected starting floor using only a scratch
// adventure. A restart can never open a real cartridge or mark a real chart.
function approach(tile) {
  for(const dir of routes(frame()).get(tile.x+','+tile.y)) {
    const turn=(CARDINALS.indexOf(dir)-CARDINALS.indexOf(frame().facing)+4)%4;
    if(turn) state=[null,turnRight,turn180,turnLeft][turn](state).state;
    state=moveForward(state).state;
  }
}
function reach(tile) {
  approach(tile);
  state=enterPoiOrDeeper(state).state;
}
function start(value) {
  closeChoice();
  const address=parseAddress(value.split('@')[0])??parseAddress(trips.prairie.split('@')[0]);
  state=deployToBiome(createInitialState(),address).state;
  narrator=travelLog(state);
  const arrival=narrator.opening();
  const sites=frame().grid.flat().filter(t=>t.poiId && getPoi(t.poiId).pages);
  const select=$('start');
  select.replaceChildren(new Option('Surface · '+address.name,address.key));
  for(const t of sites) {
    const poi=getPoi(t.poiId);
    for(let i=1;i<=poi.pages;i++) {
      select.add(new Option(coordinate(t.x,t.y)+' · '+poi.name+' '+['I','II','III'][i-1],t.siteKey+'/'+i));
    }
  }
  const group=document.createElement('optgroup');
  group.label='A Hole and a Home · sample walks';
  for(const [label,key] of samples) {
    group.append(new Option(label+' · '+activity(key.slice(0,-2)),key));
  }
  const forest=document.createElement('optgroup');
  forest.label='The Forest Keeps Its Secrets';
  for(const [label,tail] of [
    ['Old Growth · Simple','canopied/woods@7,5'],
    ['Old Growth · Involved','canopied/woods@7,0'],
    ['Old Growth · Memorable','canopied/woods@2,3'],
    ['Copse · Simple','canopied/glade@0,9'],
    ['Copse · Involved','canopied/glade@5,2'],
    ['Copse · Memorable','canopied/clearing@3,1'],
    ['Hanging Rain','tangled/thicket@3,1'],
    ['The Listeners','canopied/hollow@6,6'],
    ['The Borrowed Song','brambly/thicket@2,1'],
    ['The Double Echo · Copse','forest/rustling/damp/woods@2,0']
  ]) {
    const prefix=tail.startsWith('forest/')?'':'forest/verdant/';
    forest.append(new Option(label,prefix+tail+'/1'));
  }
  const marsh=document.createElement('optgroup');
  marsh.label='A Whistle and a Wet Sock';
  for(const [label,tail] of [
    ['Mire · Simple','murky/humid/bayou@4,0'],
    ['Mire · Involved','murky/humid/marsh@6,9'],
    ['Mire · Memorable','murky/humid/marsh@7,2'],
    ['Fen · Simple','murky/humid/fen@0,3'],
    ['Fen · Involved','murky/humid/bayou@5,8'],
    ['Fen · Memorable','murky/humid/bog@0,2'],
    ['Sleeping Islands','stagnant/mossy/quagmire@1,2'],
    ['Dry Rain','murky/humid/quagmire@0,0'],
    ['The Uninvited','squelching/sodden/slough@8,9'],
    ['Late Reflection','stagnant/brackish/slough@3,0']
  ]) marsh.append(new Option(label,'swamp/'+tail+'/1'));
  select.append(marsh,forest,group);
  select.value=value;
  origin=select.value||address.key;
  select.value=origin;
  history.replaceState(null,'','#'+origin);
  $('workshop').href='./swamp.html#'+address.key;
  for(const btn of document.querySelectorAll('[data-trip]')) {
    btn.setAttribute('aria-pressed',trips[btn.dataset.trip]===origin);
  }
  const site=sites.find(t=>origin.startsWith(t.siteKey+'/'));
  if(site) {
    reach(site);
    while(frame().page<Number(origin.at(-1))) {
      if(isTree(frame()) && frame().page===1) {
        state=moveForward(moveForward(state).state).state;
        state=interact(state,'drain').state;
      }
      if(marshClosed(frame())) {
        const steam=mire(frame());
        approach({x:steam?1:2,y:2});
        state=interact(state,steam?'shelf':footing(frame())).state;
      }
      if(curtain(frame())) for(const flower of melody(site.siteKey)) {
        approach({x:flower.at%5,y:2});
        state=interact(state,'sound').state;
      }
      reach(frame().grid.flat().find(t=>t.feature==='poi_deeper'));
    }
  }
  $('reveal').checked=false;
  const intro=site?'You stand on the threshold. LOOK ahead, or step into the dark.':text(arrival);
  message((isMarsh(frame())||isGrove(frame())||isTree(frame())||isCamp(frame())||isBurrow(frame()))?text(narrator.transition({state,kind:'enter_poi'})):intro);
  render();
}
function message(line) {
  $('message').textContent=line;
  $('message').scrollTop=0;
}
function render() {
  const f=frame(),inside=f.kind==='poi',board=$('board'),all=$('reveal').checked;
  const visited=new Set(f.visited),{clay,braces}=survey(f);
  const full=all?survey({...f,visited:f.grid.flat().filter(t=>!solid(f,t.x,t.y)).map(t=>t.x+','+t.y)}):null;
  document.querySelector('h1').textContent=inside?getFrameTitle(f,state.world):state.address.name;
  const root=state.stack[0];
  $('place').textContent=inside?state.address.name+' · '+coordinate(root.x,root.y):'Surface · '+getFrameTitle(f,state.world);
  $('position').textContent=coordinate(f.x,f.y)+' · '+DIRECTION_VECTORS[f.facing].label;
  $('percent').textContent=progress(f)+' charted';
  $('numbers').textContent=all?routes(f).size+' reachable / '+capacity(f):f.stepCount+' steps';
  tick=0;
  draw(f);
  board.classList.toggle('surface',!inside);
  board.style.gridTemplateColumns='repeat('+f.width+',1fr)';
  board.style.gridTemplateRows='repeat('+f.height+',1fr)';
  board.setAttribute('aria-label',$('position').textContent+' · '+$('percent').textContent);
  board.replaceChildren();
  for(const t of f.grid.flat()) {
    const cell=document.createElement('div'),key=t.x+','+t.y;
    const known=visited.has(key),brace=(full?.braces??braces).get(key);
    cell.className='cell';
    if(clay.has(key)||(all&&solid(f,t.x,t.y))) {
      cell.classList.add('clay');
      if(isCamp(f)) cell.textContent='▲';
    }
    else if(!known&&!all) cell.classList.add('fog');
    else {
      if(known) cell.classList.add('seen');
      const item=objectAt(state.world,f,t.x,t.y);
      const symbol=submerged(f,t.x,t.y)?'≈':item?.glyph??{poi_exit:'◁',poi_deeper:getPoi(f.poiId)?.depthStyle==='ascent'?'↑':'↓',return_gate:'❂'}[t.feature]
        ?? (!inside && t.poiId ? getPoi(t.poiId).mapGlyph : null);
      if(symbol) cell.classList.add('mark');
      cell.textContent=symbol??(known?'·':'');
      if(brace) cell.dataset.brace=brace;
      if(f.x===t.x&&f.y===t.y) {
        cell.className='cell here';
        cell.textContent=arrows[f.facing];
      }
    }
    board.append(cell);
  }
  const item=objectAt(state.world,f);
  const flags=treeState(state.world,f.siteKey);
  const who=isCamp(f)?residents(f.siteKey):null;
  const info=isMarsh(f)?marshDetails(state.world,f):isGrove(f)?forestDetails(state.world,f):isTree(f)?[
    'Pool · '+(flags.drained?'Low':'High'),
    'Minnow · '+(flags.rescued?'Rescued':flags.drained?'Stranded':'Swimming'),
    'Ladder · '+(flags.ladder?'Lowered':'Folded'),
  ]:who?[
    who.host+' & '+who.friend+' · '+who.trade,
    'Kettle · '+(f.changes.tea??(activity(f.siteKey)==='simple'?'steeping':'whistling')),
  ]:isBurrow(f)?[
    'Stone · '+(state.world.charts[f.siteKey+'/1'].changes.stone?'shifted':'in place'),
    'Nursery · '+(state.world.charts[f.siteKey+'/2']?.changes.meal??'undisturbed')
  ]:[];
  if(isMarsh(f)||isGrove(f)||who||isBurrow(f)) info.unshift('Visit · '+activity(f.siteKey));
  $('objects').textContent=['Here · '+(item?.name??'No object'),...info,'Restart clears this entire walk.'].join('\n');
  $('legend').innerHTML=isMarsh(f)?marshLegend(f):isGrove(f)?(f.poiId==='old_growth'?'~ Thread　◎ Linked log　◁ Back':'L Low　M Middle　H High　× Closed'):who?'▲ Tent　⚑ Sign　= Laundry　◁ Back':isTree(f)?'<i class="clay"></i> Wood　≈ Water　◁ Back　↑ Climb':f.poiId==='warrens'
    ? '<i class="clay"></i> Clay <i class="bar"></i> Brace　◁ Back　↓ Deeper'
    : inside?'◁ Threshold　↑ ↓ Passage':'❂ Return rune　·　◇ Landmark';
}
function commit(id) {
  const stateBefore=state;
  const result=interact(state,id);
  closeChoice();
  state=result.state;
  if(id!=='cancel') narrator.resetLook();
  const notices=discoveries(stateBefore,state);
  message([result.line??(result.kind?text(narrator.transition(result)):'You leave it be.'),...notices].join(' '));
  render();
}
function act(key) {
  if(key==='act' && (choice=interaction(state))) {
    message(choice.note);
    for(const b of document.querySelectorAll('.pad button')) b.disabled=true;
    for(const {name,id} of choice.items) {
      const button=document.createElement('button');
      button.textContent=name;
      button.dataset.verb=id;
      button.onclick=()=>commit(id);
      $('choices').append(button);
    }
    $('choices').firstChild.focus();
    return;
  }
  const before=state;
  let line;
  const turn={left:turnLeft,right:turnRight,back:turn180}[key];
  if(turn) {
    state=turn(state).state;
    narrator.resetLook();
    line='Facing '+DIRECTION_VECTORS[frame().facing].label.toLowerCase()+'.';
  } else if(key==='walk') {
    const result=moveForward(state);
    state=result.state;
    line=text(narrator.forward(getActiveFrame(before),result))||'·';
  } else {
    const result=key==='act' && enterPoiOrDeeper(state);
    if(result?.kind==='return_city') {
      start(state.address.key);
      return;
    }
    if(result) {
      state=result.state;
      line=text(narrator.transition(result));
    } else {
      const reading=narrator.look(state,key==='look');
      state=reading.state;
      line=reading.entry.reply;
    }
  }
  message([line,...discoveries(before,state)].join(' '));
  render();
}
for(const button of document.querySelectorAll('.pad button')) button.onclick=()=>act(button.id);
for(const button of document.querySelectorAll('[data-trip]')) button.onclick=()=>start(trips[button.dataset.trip]);
$('start').onchange=e=>start(e.target.value);
$('reset').onclick=()=>start(origin);
$('reveal').onchange=render;
window.addEventListener('keydown',e=>{
  if(choice) {
    if(e.key==='Escape') commit('cancel');
    return;
  }
  if((e.key==='Enter'&&e.target.matches('button,input'))||e.target.matches('select')||e.altKey||e.metaKey||e.ctrlKey) return;
  const key={ArrowUp:'walk',ArrowDown:'back',ArrowLeft:'left',ArrowRight:'right',Enter:'act',x:'look',X:'look'}[e.key];
  if(key) {e.preventDefault();act(key);}
});
const load=()=>start(location.hash.slice(1)||trips.prairie);
window.addEventListener('hashchange',load);
load();

window.setInterval(()=>{
  if(document.hidden||reduced.matches||(!isGrove(frame())&&!isMarsh(frame()))) return;
  tick++;
  draw(frame());
},200);
