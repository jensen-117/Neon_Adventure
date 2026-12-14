import test from 'node:test';
import assert from 'node:assert/strict';
import {catalog,defaults,parseAddress} from '../addresses.js';
import {arrival} from '../narration.js';
import {encounter} from '../peculiarities.js';
import {getBiome,getPoi} from '../engine.js';
import {footsteps,localDetail,stepKind} from '../footsteps.js';
import {rehearse} from '../docs/expedition.js';

test('all six composed crossings keep the rune, sign, length and distinct wording',()=>{
  for(const key of Object.values(catalog).flat()) {
    const a=parseAddress(key),lines=new Set();
    for(let v=1;v<=6;v++) {
      const hint=encounter(a,v)?.arrival();
      const text=arrival(a,v,hint);
      if(hint) assert.ok(text.endsWith(hint));
      assert.match(text,/return rune/);
      assert.doesNotMatch(text,/undefined|null|  /);
      assert.ok(text.length<=160 && text.split(' ').length<=35,text);
      lines.add(text);
    }
    assert.equal(lines.size,6,key);
  }
});

test('a long walk rests scenery and movement and spends incidents once across floors',()=>{
  for(const [biome,key] of Object.entries(defaults)) {
    const a=parseAddress(key);
    for(const id of [null,...getBiome(biome).poiPool]) {
      const poi=id && getPoi(id);
      if(poi?.kind==='vignette') continue;
      const narrate=footsteps(),last=new Map(),moments=new Set();
      let spoken=0;
      for(let page=1;page<=(poi?.pages??1);page++) {
        const frame={key:key+page,kind:poi?'poi':'overworld',poiId:id,page};
        for(let i=1;i<=180;i++) {
          Object.assign(frame,{x:i%5,y:Math.floor(i/5)%5,stepCount:i});
          const text=narrate(a,frame,1,false,poi);
          const slot=stepKind(frame,1,false);
          if(slot==='quiet') { assert.equal(text,null); continue; }
          assert.ok(text && text.length<=100,text);
          if(last.has(text)) assert.ok(spoken-last.get(text)>=(text===localDetail(a,frame)?16:10),text);
          if(slot==='moment' && moments.size<(poi?4:8)) {
            assert.ok(!last.has(text),text);
            moments.add(text);
          }
          if(moments.has(text)) assert.ok(!last.has(text),text);
          if(id==='great_cypress' && page!==2) assert.doesNotMatch(text,/shelf|shelves|fungus|gills/);
          if(id==='wisp_fen') assert.doesNotMatch(text,/has company|late|extra face|lags behind/);
          last.set(text,++spoken);
        }
      }
      assert.equal(moments.size,poi?4:8);
    }
  }
});

test('the Bayou beetle yields once and both passage instructions survive',()=>{
  const {rows}=rehearse({});
  assert.equal(rows.filter(r=>r.text.includes('beetle backs down')).length,1);
  const passages=rows.filter(r=>r.kind==='Passage');
  assert.equal(new Set(passages.map(r=>r.frame)).size,2);
  assert.ok(passages.every(r=>r.text.includes('Press ACT')));
  assert.equal(rows.filter(r=>r.kind==='Footstep' && r.repeat!==undefined).length,0);
});
