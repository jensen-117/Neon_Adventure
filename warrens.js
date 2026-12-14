import {activity,depth,isBurrow,regional,siteOf} from './dressing.js';
import {geometry,routes,DIRECTION_VECTORS} from './passages.js';

function beside(f,x,y) {
  const {left,right,brace}=geometry(f);
  return y===brace && (x===left||x===right);
}
const memories={
  split:'Six little mouths have eaten six tidy crescents out of the cap.',
  widen:'A family of buttonmoles uses the widened gap. The smallest insists on going sideways.',
  wait:'A row of tiny pawprints leads round the long way. The mushroom went first.',
};
export function burrowObject(world,f,x=f.x,y=f.y) {
  if(!isBurrow(f)||!beside(f,x,y)||f.grid[y][x]?.feature) return;
  const busy=activity(f.siteKey)!=='simple';
  if(depth(f)===1) {
    if(f.changes?.stone) return {id:'gap',name:'Open gap',glyph:'↔',hint:'A smooth stone props the timber up. The gap beneath is clear.'};
    return {id:'stone',name:'Loose stone',glyph:'◇',hint:'A loose stone rocks under the timber brace. Cobwebs stream through a crack. ACT to push.'};
  }
  if(f.changes?.meal) return {id:'family',name:'Buttonmole nursery',glyph:'⁙',hint:memories[f.changes.meal]+' ACT to listen.'};
  if(!busy) return {id:'nest',name:'Sleeping buttonmoles',glyph:'⁙',hint:'A nest of buttonmoles sleeps in a curled leaf. ACT to count noses.'};
  return {id:'meal',name:'One large mushroom',prompt:'One small hole. One determined buttonmole.',glyph:'♠',hint:'A buttonmole backs into a hole. Its enormous mushroom stays outside. ACT to help or watch.'};
}

// Point along a legal route, including round a bend. Never expose a coordinate
// or let a hint lead the player through the very edge they came to investigate.
export function trail(f) {
  if(!isBurrow(f)||f.changes?.stone||f.changes?.meal) return '';
  for(const [key,path] of routes(f)) {
    const [x,y]=key.split(',').map(Number);
    if(!beside(f,x,y)||f.grid[y][x].feature) continue;
    if(!path.length) return "";
    const dir=DIRECTION_VECTORS[path[0]].label.toLowerCase();
    if(depth(f)===2) return 'A little scratching comes from the '+dir+'.';
    return path.length===1?'Roots tremble just '+dir+' of you.':'A cool draft stirs the dust to the '+dir+'.';
  }
  return '';
}
function arrival(f) {
  if(depth(f)===1 && f.grid[f.y][f.x].feature==='poi_deeper') return 'The way down is at your feet. ACT to descend.';
  if(f.changes.stone) return 'Daylight catches the gap beneath the timber.';
  if(f.changes.meal) return 'A little round nose appears. Another. Word has got around.';
  return (depth(f)===1?'You duck under the roots. ':'Three claw marks score the clay. ')+trail(f);
}
function verbs(obj) {
  switch(obj.id) {
    case 'stone':return [['push','Shift the stone']];
    case 'nest':return [['count','Count noses']];
    case 'meal':return [['split','Break up the cap'],['widen','Widen the gap'],['wait','Sit and watch']];
    case 'family':return [['listen','Listen quietly']];
  }
}
function resolve(state,f,id) {
  const odd=activity(f.siteKey)==='memorable';
  const sign={procession:'A procession of beetles promptly changes course.',sleeping_thunder:'A low rumble shakes the dust off your sleeves.',double_echo:'Two knocks answer. The second comes from inside your boot.'}[regional(f.siteKey)];
  if(id==='push') return {key:'stone',value:true,line:(odd?'Something pushes back. You wait. Together, you roll the stone sideways.':'You roll the stone under the timber until it takes the weight.')+' The gap is clear.'+(sign?' '+sign:'')};
  if(id==='count') return {line:'Five noses. Six. Five again. One is a little brown acorn.'};
  if(id==='listen') return {line:sign??'A soft patter of feet stops when you hold your breath. Someone else is listening.'};
  const scene={
    split:'You tear the cap into strips. A small paw reaches out for each one. The last strip comes back for you.',
    widen:'You scoop clay from under the brace. The mushroom squeezes through. You can follow it now.',
    wait:'The buttonmole takes the long way round. Four smaller buttonmoles trot behind it, holding the brim.',
  }[id];
  const extra=odd?(state.world.charts[f.siteKey+'/1'].changes.stone?' A dusty paw gives you a familiar push.':' A tiny paw nudges a perfectly round stone your way.'):'';
  return {key:'meal',value:id,line:scene+extra};
}
export function validBurrow(f,visited,layout) {
  const keys=Object.keys(f.changes);
  if(!keys.length) return true;
  if(keys.length!==1 || !visited.some(c=>{
    const [x,y]=c.split(',').map(Number);
    return beside(f,x,y)&&!layout.some(([a,b])=>a===x&&b===y);
  })) return false;
  return depth(f)===1?keys[0]==='stone'&&f.changes.stone===true:
    keys[0]==='meal'&&activity(siteOf(f))!=='simple'&&typeof f.changes.meal==='string'&&Object.hasOwn(memories,f.changes.meal);
}
export const warrens={matches:isBurrow,objectAt:burrowObject,verbs,resolve,arrival};
