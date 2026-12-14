import { tales } from './folklore.js';
import { createRng, seedFor } from './world.js';

// A canon entry binds an address to a permanent tale ID (or null).
// Keep this roll independent of map versions, visits and catalog ordering.
// The v1 salt was selected against the full address book for a 65/30/5 mix.
const canon=new Map();
export function peculiarity(address,overrides=canon) {
  const {key,biome}=address;
  const pool=tales[biome];
  if(overrides.has(key)) {
    const id=overrides.get(key);
    if(id===null) return null;
    const story=pool.find(t=>t.id===id);
    if(!story) throw new Error('Unknown regional tale for '+key);
    return story;
  }
  const slot=Math.floor(createRng(seedFor(key,'folklore/2850',1))()*1000);
  return pool.find(t=>t.slot<=slot && slot<t.slot+t.width) ?? null;
}

export function setting(story,frame) {
  if(frame.kind!=='poi') return story;
  if(frame.poiId==='great_cypress' && frame.page===1 && frame.changes?.drained) return null;
  const lines=story.inside[frame.poiId+'/'+frame.page] ?? story.inside[frame.poiId];
  return lines ? {steps:lines.slice(0,2),look:lines[2]} : null;
}

// One crossing, no save writes. An interrupted investigation stays available
// on the next compatible ground. Automatic inspection never consumes it.
export function encounter(address,visit) {
  const story=peculiarity(address);
  if(!story) return null;
  const rng=createRng(seedFor(address.key,'signs/'+visit));
  const interval=()=>8+Math.floor(rng()*5);
  let remaining=interval();
  let next=Math.floor(rng()*story.steps.length);
  let pending=false,recognized=false,insideNext=0;
  return {
    arrival() {
      if((seedFor(address.key,'arrival-sign')+visit)%3!==0) return null;
      pending=true;
      return visit===1 ? story.hint : story.returning;
    },
    step(frame,quiet) {
      const place=setting(story,frame);
      if(!place || --remaining>0 || quiet) return null;
      remaining=interval();
      const index=place===story ? next++ : insideNext++;
      const line=place.steps[index%place.steps.length];
      pending=true;
      return line;
    },
    investigate(frame,lingering) {
      const place=setting(story,frame);
      if(!place || (!pending && (!lingering || recognized))) return null;
      const first=!recognized;
      pending=false;
      recognized=true;
      return {id:story.id,name:story.name,detail:place.look,first};
    },
  };
}
