// Read-only census. --lines writes the sampled manuscript as tab-separated text.
import {catalog,parseAddress} from '../addresses.js';
import {arrival} from '../narration.js';
import {encounter,peculiarity} from '../peculiarities.js';
import {generateOverworldFrame} from '../engine.js';
import {rehearse} from '../docs/expedition.js';

const openings={total:0,longBase:0,longJoined:0,over35:0,max:0,example:''};
const visits=[1,2].map(()=>({steps:0,ordinary:0,quiet:0,repeats:{},tripsWithRepeatedFootsteps:0}));
const lines=new Map();
let ordinaryFens=0;
const dump=process.argv.includes('--lines');
for(const key of Object.values(catalog).flat()) {
  const a=parseAddress(key);
  if(a.biome==='swamp' && !peculiarity(a) &&
    generateOverworldFrame(a).grid.flat().some(t=>t.poiId==='wisp_fen')) ordinaryFens++;
  for(let v=1;v<=6;v++) {
    const base=arrival(a,v);
    const text=arrival(a,v,encounter(a,v)?.arrival());
    openings.total++;
    if(base.length>160) openings.longBase++;
    if(text.length>160) openings.longJoined++;
    if(text.split(/\s+/).length>35) openings.over35++;
    if(text.length>openings.max) Object.assign(openings,{max:text.length,example:[key,v,text]});
    if(dump) console.log([key,v,0,'Arrival',text].join('\t'));
    if(v>2) continue;
    const stats=visits[v-1];
    const {counts,rows,options}=rehearse({key,visit:v});
    stats.steps+=options.length;
    stats.ordinary+=counts.ordinary;
    stats.quiet+=counts.quiet;
    let repeated=false;
    for(const r of rows) {
      if(dump && r.kind!=='Arrival') console.log([key,v,r.step,r.kind,r.text].join('\t'));
      if(r.repeat===undefined) continue;
      stats.repeats[r.kind]=(stats.repeats[r.kind]||0)+1;
      if(r.kind==='Footstep') {
        repeated=true;
        lines.set(r.text,(lines.get(r.text)||0)+1);
      }
    }
    if(repeated) stats.tripsWithRepeatedFootsteps++;
  }
}
if(!dump) console.log(JSON.stringify({openings,ordinaryFens,visits,
  frequent:[...lines].sort((a,b)=>b[1]-a[1]).slice(0,5)},null,2));

// A longer stress reading shows where routine lines start to recur.
if(!dump) {
  const keys=['plains/golden/parched/prairie','forest/hushed/mossy/glade','swamp/murky/humid/bayou'];
  for(const style of ['direct','wandering','curious']) {
    let spoken=0,repeats=0,minimumGap=Infinity;
    for(const key of keys) for(let route=1;route<=10;route++) {
      const last=new Map();
      for(const r of rehearse({key,route,length:100,style}).rows) {
        if(r.kind!=='Footstep') continue;
        if(last.has(r.text)) {
          minimumGap=Math.min(minimumGap,spoken-last.get(r.text));
          repeats++;
        }
        last.set(r.text,++spoken);
      }
    }
    console.log({style,spoken,repeats,minimumGap});
  }
}
