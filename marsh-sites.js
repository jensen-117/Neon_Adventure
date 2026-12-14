// The crossing belongs to this depth. The consequences can be seen farther in.
import {activity,depth,regional,siteOf} from './dressing.js';
import {seedFor} from './world.js';

export const mire=f=>f.poiId==='blight_mire';
export const isMarsh=f=>f?.layoutVersion===6 && (mire(f)||f.poiId==='wisp_fen');
const plans={
  blight_mire:[
    ['..oo.','..o..','ooo..','o.oo.','..o..'],
    ['.ooo.','.o.o.','.ooo.','..o..','.oo..']
  ],
  wisp_fen:[
    ['..o..','.ooo.','..o..','.ooo.','..o..'],
    ['.oo..','..oo.','..o..','..o..','.ooo.'],
    ['..o..','.ooo.','o.o.o','ooooo','..o..']
  ]
};
for(const [id,floors] of Object.entries(plans)) plans[id]=floors.map(rows=>({
  open:new Set([...rows.join('')].flatMap((c,i)=>c==='o'?[i]:[]))
}));
export const marshPlan=f=>plans[f.poiId][depth(f)-1];
const visit=f=>activity(siteOf(f));
const rare=f=>visit(f)==='memorable';
const trial=f=>depth(f)===1?visit(f)!=='simple':!mire(f)&&depth(f)===2&&rare(f);
export const footing=f=>seedFor(f.key,'footing/v1')%2?'west':'east';
export const marshClosed=f=>isMarsh(f)&&trial(f)&&(mire(f)?!f.changes?.steam:f.changes?.probe!=='firm');
export const marshWall=f=>mire(f)?'Bubbling pitch':'Deep water';
export const marshLegend=f=>mire(f)?'Hatching · pitch　↻ Vent':'Hatching · water　◇ Crossing';
const previous=(world,f,n)=>world.charts[siteOf(f)+'/'+n]?.changes??{};
const regionalMire={
  courtesy_frogs:'A frog clears its throat. The emberback nods. Only then does the frog begin.',
  sleeping_islands:'Across the pool a small island rolls over in its sleep.',
  dry_rain:'Rain vanishes a whisker above its nose. The lizard licks the air.'
};
const regionalFen={
  glass_reeds:'Two glass reeds ring as it passes between them.',
  late_reflection:'Your reflection is still offering a finger.',
  uninvited:'In the water, a second hand reaches out beside yours.',
  square_bubbles:'Four bubbles keep a perfect square around the strider.'
};
function ridge(world,f,at) {
  const {steam}=previous(world,f,1);
  if(depth(f)===1) {
    if(at===12) return {id:'ridge',name:'Peat ridge',glyph:marshClosed(f)?'×':'↑',
      hint:marshClosed(f)?'Steam scalds the ridge north. A forked vent hisses one step west.':'The way north is clear. A forked vent lies west.'};
    if(at===11) return {id:'vent',name:'Forked vent',glyph:'↻',prompt:'Where should the steam go?',
      hint:(steam==='bone'?'The hollow bone whistles.':steam==='shelf'?'Steam warms a slate shelf.':trial(f)?'A jet sweeps the ridge.':'Steam curls harmlessly into the sky.')+' ACT to turn the stone hood.'};
    if(at===10) return {id:'tracks',name:'Toe prints',glyph:'·',hint:'Five toes in the soot. Every trail leads towards the warm slate.'};
    return;
  }
  if(at===12) return {id:'lizard',name:'Emberback',glyph:'✧',prompt:f.changes.hand?'Five warm toes rest on your thumb.':'A small orange head tilts towards you.',
    hint:(steam==='shelf'?'An orange lizard lies flat on the hot slate, every toe spread wide.':steam==='bone'?'Each time the bone whistles, an orange lizard whistles back.':'An orange lizard rests by a hairline crack in the crust.')+(f.changes.hand?' ACT to watch.':' ACT to offer a hand.')};
  if(at===2) return {id:'nest',name:'Soot hollow',glyph:'✦',hint:(f.changes.hand?'A trail of orange footprints leads to your boot. ':'')+
    (rare(f)?'A dozen little noses poke out of the soot. '+(steam==='bone'?'They attempt the tune in twelve different keys.':'The smallest has fallen asleep on the largest.'):'A perfect little cast of a tail lies in the ash.')};
}
function crossing(f) {
  if(!marshClosed(f)) return {id:'ford',name:'Stepping stone',glyph:'◇',hint:'A flat stone breaks the surface. You can cross north.'};
  const side=footing(f),other=side==='east'?'west':'east';
  const clue=depth(f)===1?'Water ticks against stone under the '+side+' light. Under the '+other+', only a splash.':
    'A strider climbs out under the '+side+' light. Its feet leave six wet dots.';
  return {id:'probe',name:'Two lights',glyph:'◇',prompt:clue,
    hint:(f.changes?.probe==='wet'?'One wet boot. ':'')+clue+' ACT to test a foothold.'};
}
function fen(f,at) {
  if(depth(f)<3) {
    if(at===12) return crossing(f);
    if(at===17) return {id:'lesson',name:'Waterline',glyph:'·',hint:depth(f)===1?'A drip ticks on rock, splashes in water. Two lights hang to the north.':'Six wet dots on the stone. A water strider dries its feet one at a time.'};
    return;
  }
  if(at===12) return {id:'strider',name:'Lantern strider',glyph:'✧',prompt:f.changes.ferry?'The passenger is aboard.':'A tiny passenger is trying to board.',
    hint:f.changes.ferry?'A strider carries a wisp north. ACT to watch.':'A wisp bobs just beyond a strider’s reach. ACT to lend a finger.'};
  if(at===2) return {id:'crown',name:'The ninth light',glyph:'✦',hint:(f.changes.ferry?'Your little passenger rises to join the crown. ':'Nine wisps make a crown around a larger flame. ')+
    (rare(f)?'For a moment the whole crown tilts towards you in a courtly bow.':'Six dimples turn in a slow circle below.')};
}
function objectAt(world,f,x=f.x,y=f.y) {
  return mire(f)?ridge(world,f,y*5+x):fen(f,y*5+x);
}
function verbs(obj,state,f) {
  switch(obj.id) {
    case 'vent':return [['shelf','Warm the slate'],['bone','Play the whistle']].filter(([id])=>id!==f.changes.steam);
    case 'lizard':return f.changes.hand?[['watch','Watch quietly']]:[['hand','Offer a hand']];
    case 'probe':return [['west','Test west'],['east','Test east']];
    case 'strider':return f.changes.ferry?[['watch','Watch quietly']]:[['ferry','Bridge the gap']];
  }
}
function resolve(state,f,id) {
  const tale=regional(siteOf(f));
  switch(id) {
    case 'shelf':case 'bone':return {key:'steam',value:id,line:(id==='bone'?'The bone gives a long, low whistle.':'A warm mist rolls over the slate.')+' The ridge is clear. Go east, then north.'};
    case 'east':case 'west':return id===footing(f)
      ?{key:'probe',value:'firm',line:'Your heel catches the edge of a slab. It tips level. The way north is firm.'}
      :{key:'probe',value:'wet',line:'Splosh. Your sock fills with cold water. Try the '+footing(f)+' light.'};
    case 'hand':return {key:'hand',value:true,line:'The emberback presses one warm foot to your palm. Five orange toes. A sixth mark is its nose.'};
    case 'ferry':return {key:'ferry',value:true,line:'The wisp rolls down your finger onto the strider. Six golden dimples skim north.'};
    case 'watch':return {line:mire(f)?(regionalMire[tale]??'The emberback tries to warm the underside of its chin on your thumb.'): (regionalFen[tale]??'A tiny wake curls round your boot like a question mark.')};
  }
}
function arrival(f) {
  if(f.y===0) return 'The descent is at your feet. ACT to go back down.';
  return (mire(f)?['The Hissing Ridge. A slow hiss comes and goes ahead.','The Cinder Bed. Five-toed prints lead north.']:
    ['The Ticking Ford. A drop strikes stone to the north.','The Six Footprints. Something skates between the lights.','The Lantern Court. A little light waits on the water.'])[depth(f)-1];
}
export const marshSite={matches:isMarsh,objectAt,verbs,resolve,arrival};
export function marshDetails(world,f) {
  const a=previous(world,f,1),b=previous(world,f,2),c=previous(world,f,3);
  return mire(f)?['Steam · '+(a.steam??(visit(f)!=='simple'?'ridge':'sky')),'Emberback · '+(b.hand?'greeted':'waiting')]:
    [1,2].map(n=>{
      const floor={...f,key:siteOf(f)+'/'+n};
      return 'Ford '+n+' · '+(trial(floor)?footing(floor)+' · '+(previous(world,f,n).probe??'untested'):'open');
    }).concat('Passenger · '+(c.ferry?'aboard':'waiting'));
}
export function marshArt(world,f) {
  return {id:objectAt(world,f)?.id,steam:previous(world,f,1).steam,hand:f.changes.hand,
    ferry:f.changes.ferry,side:footing(f),rare:rare(f)};
}
export function validMarsh(f,visited,world) {
  if(!isMarsh(f)) return false;
  const n=depth(f),c=f.changes;
  if(n>1&&!world.charts[siteOf(f)+'/'+(n-1)].visited.includes('2,0')) return false;
  if(marshClosed(f)&&visited.some(v=>Number(v[2])<2)) return false;
  const keys=Object.keys(c);
  if(!keys.length) return true;
  if(keys.length!==1) return false;
  if(mire(f)&&n===1) return visited.includes('1,2')&&['shelf','bone'].includes(c.steam);
  if(!visited.includes('2,2')) return false;
  if(mire(f)) return c.hand===true;
  return n===3?c.ferry===true:trial(f)&&['firm','wet'].includes(c.probe);
}
