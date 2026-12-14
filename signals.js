// A sound can suggest a direction. Only stepping onto the tile charts it.
import {DIRECTION_VECTORS} from './passages.js';

const voices={
  merchant_train:{
    far:4, distant:'A little brass bell rings in the distance.',
    near:'Harness bells jingle. A wooden wheel creaks.',
    listen:'Three bells, then the creak of a wheel',
  },
  blight_mire:{
    far:3, distant:'A low hiss dies away.',
    near:'Something spits and bubbles. A long hiss follows.',
    listen:'Pitch bubbles and steam hisses',
  },
  wisp_fen:{
    far:3, distant:'A faint ticking rises from the water.',
    near:'Water ticks on stone, then splashes into a pool.',
    listen:'Water ticks against stone',
  },
  great_cypress:{
    far:5, distant:'You catch the hollow murmur of running water.',
    near:'Water rushes inside something wooden. A very large something.',
    listen:'Water runs through hollow wood',
  },
};
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);

function sources(frame) {
  const result=[];
  if(frame.kind!=='overworld') return result;
  for(const row of frame.grid) for(const tile of row) {
    const voice=voices[tile.poiId];
    if(!voice) continue;
    const range=distance(frame,tile);
    result.push({tile,voice,range,band:range<=2?'near':'distant'});
  }
  return result;
}

// Listen in the facing direction first. Row order breaks equal-distance ties.
export function listen(frame) {
  const dir=DIRECTION_VECTORS[frame.facing];
  const forward=({tile})=>Number((tile.x-frame.x)*dir.dx+(tile.y-frame.y)*dir.dy>0);
  const source=sources(frame).filter(s=>s.range>0 && s.range<=s.voice.far)
    .sort((a,b)=>forward(b)-forward(a)||a.range-b.range)[0];
  if(!source) return '';
  const {tile,voice,band}=source;
  const ns=tile.y===frame.y?'':tile.y<frame.y?'north':'south';
  const ew=tile.x===frame.x?'':tile.x<frame.x?'west':'east';
  return voice.listen+' to the '+ns+ew+(band==='near'?', close by.':', faint but steady.');
}

// Only an approach can speak. A missed beat can wait for the next approach.
// Walking round a source or crossing the near boundary twice stays quiet.
export function hearing() {
  const heard=new Map(),lastLine=new Map();
  let lastStep=-Infinity;
  return (before,frame,available)=>{
    const eligible=[];
    for(const s of sources(frame)) {
      const {tile,voice,range}=s;
      const key=tile.siteKey;
      if(range>voice.far+1) heard.delete(key);
      if(!range) heard.set(key,'near');
      if(!available || range>voice.far || range>=distance(before,tile)) continue;
      eligible.push(s);
    }
    if(!eligible.length || frame.stepCount-lastStep<3) return null;
    const {tile,voice,band}=eligible.sort((a,b)=>a.range-b.range)[0];
    // A quiet nearby source still masks more distant sounds on this approach.
    if(heard.get(tile.siteKey)==='near'||heard.get(tile.siteKey)===band) return null;
    if(frame.stepCount-(lastLine.get(voice[band])??-Infinity)<12) return null;
    lastStep=frame.stepCount;
    heard.set(tile.siteKey,band);
    lastLine.set(voice[band],lastStep);
    return voice[band];
  };
}
