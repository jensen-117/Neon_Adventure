// Thirsty Tree, layout 3. Entries and ordinary stairs stay on the trunk.
// The two edges out of the sluice are underwater at high water.
import {peculiarity} from './peculiarities.js';
import {seedFor} from './world.js';
import {siteName} from './journal.js';
import {POIS} from './sites.js';

export const isTree=f=>f?.poiId==='great_cypress' && f.layoutVersion===3;
export const tier=f=>Number(f.key.at(-1));
const floors=[
  ['..oo.','..o..','oooo.','..ooo','.ooo.'],
  ['.....','.ooo.','ooooo','oooo.','..o..'],
  ['..o..','.ooo.','ooooo','.o.o.','.ooo.'],
];
const shapes=floors.map(rows=>({open:new Set([...rows.join('')].flatMap((v,i)=>v==='o'?[i]:[]))}));
export const shape=f=>shapes[tier(f)-1];
export const stairRow=f=>tier(f)-1;
export const flooded=(f,a,b)=>isTree(f)&&tier(f)===1&&!f.changes?.drained &&
  ((a===12 && (b===7||b===11))||(b===12 && (a===7||a===11)));
export const submerged=(f,x,y)=>isTree(f)&&tier(f)===1&&!f.changes?.drained && shape(f).open.has(5*y+x) && (y<2||x<2&&y===2);

export function treeState(world,site) {
  const roots=world.charts[site+'/1']?.changes;
  return {drained:!!roots?.drained,rescued:!!roots?.rescued,ladder:!!world.charts[site+'/2']?.changes.ladder};
}

// Only call for a visited tile on MAP, or an adjacent tile on LOOK.
export function objectAt(world,f,x=f.x,y=f.y) {
  if(!isTree(f)) return;
  const {drained,rescued,ladder}=treeState(world,f.siteKey);
  const at=tier(f)+'/'+x+','+y;
  switch(at){
    case '1/2,4': if(ladder) return {id:'foot',glyph:'⇈',name:'Ladder to the shelves',hint:'A ladder hangs beside the exit. ACT to climb or leave.'}; break;
    case '1/2,2': return {id:'sluice',glyph:'≡',name:drained?'Open sluice':'Root sluice',
      hint:drained?'The stair is dry to the north. ACT to refill the pool.':'Water pours through a hole in the board below an old tide mark. ACT to lift it.'};
    case '1/1,2': if(drained) return rescued
      ? {id:'cup',glyph:'∪',name:'Empty bark cup',hint:'The little cup rocks gently. A single scale shines inside.'}
      : {id:'fish',glyph:'≈',name:'Stranded minnow',hint:'A minnow flicks its tail in a cup of wet bark. ACT to help.'}; break;
    case '2/2,3': return {id:'fork',glyph:'Y',name:'Fork in the shelves',hint:'The bright shelves climb north. A wooden rung pokes out to the west.'};
    case '2/0,2': return {id:'ladder',glyph:ladder?'⇊':'≡',name:ladder?'Lowered ladder':'Folded ladder',
      hint:ladder?'The ladder reaches the roots. ACT to climb down.':'A ladder lies folded like a concertina. You can see the entrance below. ACT to lower it.'};
    case '3/2,2': return {id:'crown',glyph:'◉',name:'Crown pool',hint:'The rain pool holds a patch of sky wider than the opening above it. LOOK twice or ACT.'};
  }
}

export function crown(state) {
  const site=state.stack.at(-1).siteKey;
  const strange=peculiarity(state.address)?.id==='uninvited';
  const lines=[
    'A flotilla of seed husks circles the pool. Each carries one very dry beetle. The last one is bailing with a petal.',
    'Three beetles race in little bark boats. A fourth beetle, on the bank, holds up a leaf with a perfectly round hole in it.',
    'A beetle in a seed boat salutes you. One by one, the entire fleet runs aground.',
  ];
  const scene=strange?'You lean over the pool. Your reflection looks up. Someone behind it reaches past your shoulder and wipes a drop of rain from their side of the sky.':lines[seedFor(site,'flotilla')%lines.length];
  return scene+(treeState(state.world,site).rescued?' A silver minnow surfaces. It regards you with considerable familiarity.':'');
}

export function rumor(state) {
  const f=state.stack.at(-1);
  if(f.kind!=='overworld'||f.grid[f.y][f.x].poiId!=='merchant_train') return;
  const distance=t=>Math.abs(t.x-f.x)+Math.abs(t.y-f.y);
  const t=f.grid.flat().filter(t=>t.poiId==='great_cypress' && distance(t)<=6)
    .sort((a,b)=>distance(a)-distance(b))[0];
  if(!t) return;
  const name=siteName(state.world,t.siteKey,POIS.great_cypress);
  const route=[t.y!==f.y && Math.abs(t.y-f.y)+(t.y<f.y?' north':' south'),t.x!==f.x && Math.abs(t.x-f.x)+(t.x<f.x?' west':' east')].filter(Boolean).join(', then ');
  const chart=state.world.charts[t.siteKey+'/1'];
  const tip=chart && chart.layoutVersion!==3?'Good shade up there.':treeState(state.world,t.siteKey).ladder?'Someone’s let down the ladder!':'Mind the board. I once let the whole pond out.';
  return 'The driver points with a crust of bread. “'+name+'? From here, '+route+'. '+tip+'”';
}

function verbs(obj,state,f) {
  const {drained,ladder}=treeState(state.world,f.siteKey);
  return {
    foot:[['up','Climb to Tier II'],['exit','Leave the tree']],
    sluice:[drained?['fill','Refill the pool']:['drain','Lift the board']],
    fish:[['rescue','Float the bark cup']],
    ladder:[ladder?['down','Climb to the roots']:['lower','Lower the ladder']],
    crown:[['watch','Look into the pool']],
  }[obj.id];
}
function resolve(state,f,id) {
  const change=(key,value,line)=>({key,value,line});
  switch(id){
    case 'drain': return change('drained',true,'The board gives with a gulp. A carved stair rises north out of the foam.'+
      (f.changes.rescued?' An empty cup bobs to the west.':' Something silver flaps to the west.'));
    case 'fill': return change('drained',false,'The board slides home. Water swallows the stair and the west ledge.'+
      (f.changes.rescued?'':' A small fish darts into the shade.'));
    case 'rescue': return change('rescued',true,'You ease the bark cup into a trickle. The minnow noses your thumb once, then swims upstream.');
    case 'lower': return change('ladder',true,'The ladder unfolds, rung by rung. A hollow knock comes from the entrance far below. ACT here to climb down.');
    case 'watch': return {line:crown(state)};
    case 'exit': return {travel:'exit'};
    case 'up': return {travel:'up',page:2,x:0,y:2,facing:'S',line:'You climb straight to Tier II. The air smells of warm mushrooms.'};
    case 'down': return {travel:'down',x:2,y:4,facing:'N',line:'You climb down to the entrance. The ladder stays put. ACT to climb or leave.'};
  }
}
function arrival(f,state) {
  const {drained,ladder}=treeState(state.world,f.siteKey);
  return f.page===3?'Daylight at last. A pool glints beyond the great knot. Follow either rim.':
        f.page===2?'The shelves fork above you. A crooked line of nail heads runs west.':
        f.y===4?(ladder?'A ladder sways here. ACT to climb or leave.':drained?'The root pool is low. The north stair stands clear.':'The path runs north to a wooden sluice. A pool laps at its boards.'):
        'Passage onward · ACT to climb. The sluice is south.';
}
export const cypress={matches:isTree,objectAt,verbs,resolve,arrival};
