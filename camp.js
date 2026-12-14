import {seedFor} from './world.js';
import {activity,isCamp,regional,siteOf} from './dressing.js';

const crews=[
  {trade:'cloud surveyors',sign:'CLOUD OFFICE. Knock upwards.',wash:'A row of socks hangs in order of increasing cloudiness.',drink:'Rain tea. There’s a little weather left in it.',reply:'marks a small cumulus on the chart. It’s the steam from your cup.'},
  {trade:'mushroom merchants',sign:'FRESH CAPS. Stems at half price.',wash:'Mushrooms dry in pairs on the washing line. One pair is socks.',drink:'Mushroom broth. A single chive sails by.',reply:'fishes a mushroom out of your cup. “That one’s for showing.”'},
  {trade:'off-duty adventurers',sign:'ON HOLIDAY. Please take emergencies to the next tent.',wash:'Six left socks dry on the line. The search continues.',drink:'Strong black tea. The spoon stands up quite happily.',reply:'salutes with a biscuit and goes back to mending a sock.'},
];
const names=['Pell','Nim','Cora','Brindle','Fen','Doss','Tansy','Mallow'];
export function residents(site) {
  const i=seedFor(site,'host')%names.length;
  return {...crews[seedFor(site,'trade')%crews.length],host:names[i],
    friend:names[(i+1+seedFor(site,'guest')%(names.length-1))%names.length]};
}

// Tent interiors occupy cells. The central hearth square includes its dry apron.
const plans=[[6,8],[6,8,15],[6,8,19]].map(tents=>({
  open:new Set(Array.from({length:25},(_,i)=>i).filter(i=>!tents.includes(i)))
}));
export const campPlan=f=>plans[seedFor(siteOf(f),'canvas')%plans.length];
export function campArrival(f) {
  const {host,friend,trade}=residents(f.siteKey);
  const call=f.changes.tea?'Two cups knock together in welcome.':activity(f.siteKey)==='simple'?'Tea is steeping by the fire.':'A kettle whistles. “Someone ought to see to that.”';
  return host+' and '+friend+', '+trade+', have pitched camp here. '+call;
}
const local={
  bellwind:'The pennant chimes in the same key as the kettle.',
  white_hares:'A white hare tips one black ear into the saucer.',
  procession:'A file of beetles takes the long way round your cup.',
  sleeping_thunder:'The ground gives a low growl. Two spoons jump.',
};
const memories={
  lift:'A folded cloth waits for you beside the handle.',
  call:'Your mug says TOWN CRIER in fresh chalk.',
  pour:'Someone has painted a tiny line inside your cup. “This much.”',
};
export function campObject(world,f,x=f.x,y=f.y) {
  if(!isCamp(f)) return;
  const crew=residents(f.siteKey),at=5*y+x;
  const kind=activity(f.siteKey),tea=f.changes?.tea;
  const walking=kind==='memorable' && tea;
  if(at===21) return {id:'sign',glyph:'⚑',name:'Battered signpost',hint:crew.sign+' — '+crew.host+' & '+crew.friend+'. ACT to turn it over.'};
  if(at===2) return {id:'line',glyph:'=',name:'Washing line',hint:crew.wash};
  if(walking && at===12) return {id:'tracks',glyph:'∴',name:'Little tracks',hint:'Two rows of sooty footprints lead east from the fire.'};
  if(at!==(walking?13:12)) return;
  if(tea||kind==='simple') return {id:'cup',glyph:'∪',name:walking?'Traveling kettle':'Tea for one',
    hint:(walking?'The kettle tucks its feet under itself. ':'')+(memories[tea]??crew.host+' left a cup here for the next visitor.')+' ACT for a sip.'};
  return {id:'kettle',glyph:'♨',name:'The whistling kettle',prompt:'“Someone ought to see to that.”',hint:'The lid rattles. “Your turn, '+crew.host+'!” A muffled “Yesterday was my turn.” ACT to help.'};
}
function verbs(obj) {
  switch(obj.id) {
    case 'sign':return [['read','Turn it over']];
    case 'cup':return [['sip','Have a sip']];
    case 'kettle':return [['lift','Take it off the fire'],['call','Call out “Tea!”'],['pour','Pour yourself a cup']];
  }
}
function resolve(state,f,id) {
  const c=residents(f.siteKey),sign=local[regional(f.siteKey)];
  if(id==='read') return {line:'In smaller letters, “If found, please return this sign to the front of the camp.”'};
  if(id==='sip') return {line:c.drink+' '+(sign??c.host+' '+c.reply)};
  const response={
    lift:'You lift the kettle with a folded sleeve. “Thank you,” says '+c.host+'. “I was winning that argument.”',
    call:'“Tea!” Both tents empty at once. '+c.friend+' counts the cups and puts one in your hand.',
    pour:'You pour a generous cup. A hand pokes through the tent flap with a much larger one.',
  }[id];
  const after=activity(f.siteKey)==='memorable'?' The kettle sprouts two brass feet and trots east. “Stay,” says '+c.host+'.':sign?' '+sign:'';
  return {key:'tea',value:id,line:response+after};
}
export function validCamp(f,visited) {
  const keys=Object.keys(f.changes);
  return !keys.length || (keys.length===1 && keys[0]==='tea' && activity(siteOf(f))!=='simple' &&
    visited.includes('2,2') && verbs({id:'kettle'}).some(([id])=>id===f.changes.tea));
}
export const camp={matches:isCamp,objectAt:campObject,verbs,resolve,arrival:campArrival};
