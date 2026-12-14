import {isMarsh,marshPlan,marshClosed,marshWall,mire} from './marsh-sites.js';
// Site layouts are independent of the surface generator and the order of visits.
import {seedFor,createRng} from './world.js';

import {isBurrow,isCamp} from './dressing.js';
import {campPlan} from './camp.js';
import {isTree,shape,flooded} from './cypress.js';
import {isGrove,grovePlan,curtain} from './forest-sites.js';
export const layoutFor=id=>['blight_mire','wisp_fen'].includes(id)?6:['old_growth','enchanted_copse'].includes(id)?5:id==='great_cypress'?3:['wild_camp','warrens'].includes(id)?4:2;
export const CARDINALS=['N','E','S','W'];
export const DIRECTION_VECTORS={
  N:{dx:0,dy:-1,label:'North'}, E:{dx:1,dy:0,label:'East'},
  S:{dx:0,dy:1,label:'South'}, W:{dx:-1,dy:0,label:'West'},
};
const index=(x,y)=>5*y+x;
const edge=(a,b)=>Math.min(a,b)*25+Math.max(a,b);

export function siteVersion(world,siteKey,poiId) {
  const first=world.charts[siteKey+'/1'];
  return first ? first.layoutVersion ?? 1 : layoutFor(poiId);
}

// Two chambers joined at a single waist. Each has a protected 2x2 core.
// Add contiguous lips to either side. The brace cuts one side of a loop,
// so both ends can always be reached without opening it.
function burrow(key) {
  const rng=createRng(seedFor(key,'warrens/v2'));
  const open=new Set();
  const neck=rng()<.5?1:3;
  const left=Math.min(neck,2),right=left+1;
  open.add(index(neck,2));
  for(const y of [0,1,3,4]) {
    const start=left-Math.floor(rng()*(left+1));
    const end=right+Math.floor(rng()*(5-right));
    for(let x=start;x<=end;x++) open.add(index(x,y));
  }
  const brace=rng()<.5?1:3;
  return {open,left,right,brace,closed:edge(index(left,brace),index(right,brace))};
}

// Cache only the last immutable blueprint. No player state or map discovery.
let lastKey,plan;
export function geometry(frame) {
  if(isMarsh(frame)) return marshPlan(frame);
  if(isGrove(frame)) return grovePlan(frame);
  if(isCamp(frame)) return campPlan(frame);
  if(isTree(frame)) return shape(frame);
  if(!isBurrow(frame) && (frame.layoutVersion!==2 || frame.poiId!=='warrens')) return null;
  if(frame.key!==lastKey) {
    plan=burrow(frame.key);
    lastKey=frame.key;
  }
  return plan;
}

export function solid(frame,x,y) {
  const shape=geometry(frame);
  return shape ? !shape.open.has(index(x,y)) : false;
}
export function capacity(frame) {
  return geometry(frame)?.open.size ?? frame.width*frame.height;
}
export function progress(frame) {
  return Math.round(100*frame.visited.length/capacity(frame))+'%';
}

// A query never moves the cursor, charts a tile or spends a step.
export function passage(frame,direction=frame.facing,x=frame.x,y=frame.y) {
  const {dx,dy}=DIRECTION_VECTORS[direction];
  const nx=x+dx,ny=y+dy;
  let kind='clear';
  if(nx<0 || ny<0 || nx>=frame.width || ny>=frame.height) kind='outside';
  else if(solid(frame,nx,ny)) kind='occupied';
  else if(marshClosed(frame)&&edge(index(x,y),index(nx,ny))===edge(12,7)) kind='closed-edge';
  else if(curtain(frame)&&edge(index(x,y),index(nx,ny))===edge(2,7)) kind='closed-edge';
  else if(flooded(frame,index(x,y),index(nx,ny))) return {kind:'closed-edge',water:true,x:nx,y:ny};
  else if(geometry(frame)?.closed===edge(index(x,y),index(nx,ny))) {
    const opened=isBurrow(frame) && (frame.changes?.stone || frame.changes?.meal==='widen');
    if(!opened) kind='closed-edge';
  }
  return {kind,x:nx,y:ny};
}

export function obstruction(kind,dir,frame,water) {
  const d=DIRECTION_VECTORS[dir].label.toLowerCase();
  if(water) return 'Deep water covers the way '+d+'. ACT at the sluice.';
  if(kind==='occupied' && isMarsh(frame)) return marshWall(frame)+' blocks the way '+d+'.';
  if(kind==='closed-edge' && isMarsh(frame)) return mire(frame)?'Steam covers the ridge. Turn the vent one step west.':'No footing yet. ACT to test the lights.';
  if(kind==='occupied' && isGrove(frame)) return 'Thick roots block the way '+d+'.';
  if(kind==='closed-edge' && curtain(frame)) return 'Interwoven branches bar the passage. LOOK at the listening stone.';
  if(kind==='occupied' && isCamp(frame)) return 'A pegged tent blocks the way '+d+'.';
  if(kind==='occupied' && isTree(frame)) return 'Solid heartwood blocks the way '+d+'.';
  if(kind==='occupied') return 'Packed clay blocks the way '+d+'.';
  if(kind==='closed-edge') return 'A timber brace bars the way '+d+'. Try going around.';
  return 'The boundary blocks travel '+d+'.';
}

// Chart only the faces touching a surveyed square. The far side stays dark.
export function survey(frame) {
  const clay=new Set(),braces=new Map();
  if(geometry(frame)) for(const here of frame.visited) {
    const [x,y]=here.split(',').map(Number);
    for(const d of CARDINALS) {
      const q=passage(frame,d,x,y);
      if(q.kind==='occupied') clay.add(q.x+','+q.y);
      if(q.kind==='closed-edge'&&!q.water&&!isGrove(frame)&&!isMarsh(frame)) braces.set(here,d);
    }
  }
  return {clay,braces};
}

// Developer survey and route tests. Keep this knowledge out of the Atlas.
export function routes(frame) {
  const queue=[[frame.x,frame.y,[]]],paths=new Map();
  for(const [x,y,path] of queue) {
    const key=x+','+y;
    if(paths.has(key)) continue;
    paths.set(key,path);
    for(const d of CARDINALS) {
      const q=passage(frame,d,x,y);
      if(q.kind==='clear') queue.push([q.x,q.y,[...path,d]]);
    }
  }
  return paths;
}
