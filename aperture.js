import { landscape } from './landscape.js';
import { OVERWORLD_SIZE } from './engine.js';

const center=Math.floor(OVERWORLD_SIZE/2);
const clamp=n=>Math.min(1,Math.max(0,n));
const ease=n=>n*n*(3-2*n);
const mix=(a,b,n)=>a+(b-a)*n;
export const DORMANT=0, TUNING=1, ALIGNED=2, CROSSING=3;
export const REEL_MS=135;
const radii=[6.5,10.5,13.5,13.5];

// Only the landscape seed is needed. No tile, chart or discovery data.
export function gateView(address,stage=ALIGNED) {
  return {sceneId:'rune_gate',gateBiome:address.biome,iris:radii[stage],
    destination:stage ? landscape(address.key,center,center) : null,aligned:stage>=ALIGNED};
}

// Decoration runs independently of the game. Inputs can supersede an
// unfinished motion, including deployment, without queuing actions.
export function createIris() {
  let last=null, motion=null;
  function reset() { last=motion=null; }
  function sample(address,stage,angle,spin,now,tick,still=false) {
    const key=address.key+'|'+stage;
    if(!last || key!==last.key || angle!==last.angle || still) {
      const target=gateView(address,stage);
      const crossing=stage===CROSSING;
      const from=last?.view ?? {iris:6.5,rotation:0};
      const rotation=from.rotation ?? 0;
      const turn=angle-(last?.angle ?? 0);
      const rolling=spin && turn!==0 && stage===TUNING;
      const duration=rolling ? REEL_MS*4 : crossing ? 330 : target.iris===from.iris ? 120 : 230;
      // Align the selected stone at twelve o'clock by the shortest arc.
      const end=stage>=ALIGNED ? Math.round(rotation/(2*Math.PI))*2*Math.PI : rotation+turn;
      motion={from,rotation,end,start:now,duration,rolling,crossing};
      if(still || (!last && !stage)) motion=null;
      last={key,angle,target,view:target};
    }
    const view={...last.target};
    if(motion) {
      const {start,duration,from,end,rotation,rolling,crossing}=motion;
      const progress=clamp((now-start)/duration);
      const n=ease(progress);
      view.rotation=mix(rotation,end,n);
      view.iris=mix(from.iris,view.iris,rolling ? ease(clamp(progress*2)) : n);
      if(!view.destination && progress<1) view.destination=from.destination;
      if(rolling) view.reel=progress;
      if(crossing) view.crossing=n;
      if(progress===1) motion=null;
    } else {
      view.rotation=stage>=ALIGNED || still ? 0 : last.view.rotation ?? 0;
      if(!still && stage<ALIGNED) view.rotation+=(tick-(last.tick??tick))*.08;
    }
    last.tick=tick;
    last.view=view;
    return view;
  }
  return {sample,reset,get moving(){return !!motion;}};
}
