// A rehearsal owns its entire world. No shelf, storage or live input handlers.
// Keep navigation independent of prose and reading frequency so an editor
// can change a line, or turn LOOK off, and walk exactly the same route.
import { parseAddress,defaults } from '../addresses.js';
import { createRng,seedFor } from '../world.js';
import { coordinate,discoveries } from '../atlas.js';
import { travelLog } from '../travel-log.js';
import { CARDINALS,passage,createInitialState,deployToBiome,
  interact,enterPoiOrDeeper,getActiveFrame,getCurrentTile,getFrameTitle,getTile,
  moveForward,retreatLayer,returnToCity,tileKey,turn180,turnLeft,turnRight } from '../engine.js';

export function settings(input={}) {
  const allowed=(v,list,fallback)=>list.includes(v) ? v : fallback;
  return {
    key:parseAddress(input.key)?.key ?? defaults.swamp,
    visit:allowed(Number(input.visit),[1,2,3,4,5,6],1),
    length:allowed(Number(input.length),[12,25,50,100],25),
    style:allowed(input.style,['direct','wandering','curious'],'direct'),
    every:allowed(Number(input.every),[0,1,3,5,10],5),
    enter:input.enter!==false && input.enter!=='no',
    route:Math.min(9999,Math.max(1,Math.floor(Number(input.route)||1))),
  };
}

function direction(frame,style,random,seen) {
  const choices=[];
  for(const [i,d] of CARDINALS.entries()) {
    const path=passage(frame,d);
    if(path.kind!=='clear') continue;
    const tile=getTile(frame,path.x,path.y);
    const turn=(i-CARDINALS.indexOf(frame.facing)+4)%4;
    const fresh=!seen.has(tileKey(tile.x,tile.y));
    let score=random();
    if(turn===2) score-=1;
    if(fresh) score+=style==='wandering' ? .35 : 2;
    if(turn===0) score+=style==='direct' ? 1.2 : .15;
    if(style==='curious' && fresh && ((frame.kind==='overworld' && tile.poiId) || tile.feature)) score+=3;
    choices.push({turn,score});
  }
  return choices.sort((a,b)=>b.score-a.score)[0].turn;
}

export function rehearse(input) {
  const options=settings(input),address=parseAddress(options.key);
  let state=createInitialState();
  const rows=[];
  const byFrame=new Map(),entered=new Set();
  const {length,style,route,every}=options;
  for(let visit=1;visit<=options.visit;visit++) {
    // Revisit the same itinerary, including chart coverage and findings.
    const random=createRng(seedFor(address.key,'reading/v1/'+route));
    byFrame.clear();
    entered.clear();
    let step=0;
    const log=(entry,action)=>{
      if(visit!==options.visit) return;
      const frame=getActiveFrame(state);
      const text=entry.segments.map(s=>typeof s==='string'?s:s.text).join('');
      const at=coordinate(frame.x,frame.y)+' '+frame.facing;
      rows.push({step,action,at,frame:frame.key,location:getFrameTitle(frame,state.world),
        kind:entry.kind,source:entry.source,text,rule:entry.rule,slot:entry.slot,familiar:entry.familiar});
      if(entry.notice) log({kind:'Atlas',source:'field-records.js + travel-log.js',segments:[entry.notice]},action);
    };
    function announce(before,action) {
      const notices=discoveries(before,state);
      if(notices.length) log({kind:'Discovery',source:'atlas.js',segments:[notices.join(' ')]},action);
    }
    const before=state;
    state=deployToBiome(state,address).state;
    const narrator=travelLog(state);
    log(narrator.opening(),'Cross');
    announce(before,'Cross');
    function look() {
      const reading=narrator.look(state,true);
      state=reading.state;
      log(reading.entry,'LOOK');
    }
    function change(result,withdraw=false) {
      const prior=state;
      state=result.state;
      const action=withdraw ? 'Menu retreat' : 'ACT';
      log(narrator.transition(result,withdraw),action);
      announce(prior,action);
    }
    for(step=1;step<=length;step++) {
      const frame=getActiveFrame(state);
      if(!byFrame.has(frame.key)) byFrame.set(frame.key,new Set([tileKey(frame.x,frame.y)]));
      const seen=byFrame.get(frame.key);
      const turn=direction(frame,style,random,seen);
      if(turn) {
        state=[null,turnRight,turn180,turnLeft][turn](state).state;
        narrator.resetLook();
      }
      const prior=state;
      const result=moveForward(prior);
      if(!result.moved) throw new Error('Route blocked at step '+step);
      state=result.state;
      seen.add(tileKey(result.tile.x,result.tile.y));
      const action=['Forward','Right + forward','Around + forward','Left + forward'][turn];
      log(narrator.forward(getActiveFrame(prior),result),action);
      announce(prior,action);
      if(every && step%every===0) {
        look();
        if(style==='curious') { look(); look(); }
      }
      const tile=getCurrentTile(state);
      if(options.enter && frame.kind==='overworld' && tile.poiId && !entered.has(tile.siteKey)) {
        entered.add(tile.siteKey);
        change(enterPoiOrDeeper(state));
      } else if(frame.kind==='poi') {
        const lift=interact(state,'drain');
        if(lift.line) {
          state=lift.state;
          narrator.resetLook();
          log({kind:'Interaction',source:'engine.js',segments:[lift.line]},'Lift the board');
        }
        if(tile.feature==='poi_deeper' && !entered.has(frame.key)) {
          entered.add(frame.key);
          change(enterPoiOrDeeper(state));
        } else if(tile.feature==='poi_exit') change(enterPoiOrDeeper(state));
        else if(getActiveFrame(state).stepCount>=10) change(retreatLayer(state),true);
      }
    }
    if(visit<options.visit) state=returnToCity(state);
  }
  const counts={quiet:0,ordinary:0,looks:0,repeats:0,interiors:0};
  const last=new Map();
  for(const r of rows) {
    if(r.slot) counts.ordinary++;
    if(r.kind==='Quiet') counts.quiet++;
    if(r.kind==='LOOK'||r.kind==='Recognition') counts.looks++;
    if(r.kind==='Entrance'||r.kind==='Floor') counts.interiors++;
    if(r.text && r.kind!=='Discovery' && r.kind!=='Atlas') {
      if(last.has(r.text)) { r.repeat=last.get(r.text); counts.repeats++; }
      last.set(r.text,r.step);
    }
  }
  return {options,rows,counts,name:address.name};
}

export function annotation(r) {
  const fields=[String(r.step).padStart(2,'0'),r.at,r.action,r.kind];
  if(r.slot) fields.push(r.slot+' slot',r.familiar?'familiar':'new');
  if(r.repeat!==undefined) fields.push('also step '+r.repeat);
  fields.push(r.source);
  return fields.join(' · ');
}

export function manuscript(trip,annotated=false) {
  const o=trip.options;
  const lines=[trip.name,'Visit '+o.visit+' · '+o.length+' steps · '+o.style+' · Route '+o.route,
    (o.every ? 'LOOK every '+o.every+' steps' : 'LOOK off')+' · Landmarks '+(o.enter?'on':'off')];
  for(const r of trip.rows) {
    if(r.rule && r.step) lines.push(r.rule);
    if(annotated || r.text) lines.push((annotated ? '['+annotation(r)+']\n' : '')+(r.text || '·'));
  }
  return lines.join('\n\n')+'\n';
}
