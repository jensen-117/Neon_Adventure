import test from 'node:test';
import assert from 'node:assert/strict';
import {catalog,defaults,parseAddress} from '../addresses.js';
import {POIS} from '../engine.js';
import {footsteps,stepKind,localDetail,sampleWalk} from '../footsteps.js';

test('twenty ordinary steps keep their mix and never leave four quiet in a row',()=>{
  for(const kind of ['poi','overworld']) for(const familiar of [false,true]) {
    for(let visit=1;visit<=30;visit++) {
      const steps=Array.from({length:24},(_,stepCount)=>stepKind({key:defaults.swamp,kind,stepCount},visit,familiar));
      const counts=['quiet','short','local','moment'].map(k=>steps.slice(0,20).filter(s=>s===k).length);
      assert.deepEqual(counts,kind==='poi' ? familiar?[10,4,4,2]:[5,7,6,2] : familiar?[12,2,4,2]:[8,6,4,2]);
      assert.doesNotMatch(steps.map(s=>s[0]).join(''),/qqqq/);
    }
  }
});

function checkWalk(address,poi,page) {
  const key=address.key;
  const narrate=footsteps(), recent=[];
  const frame={key,kind:poi?'poi':'overworld',page,poiId:poi?.id};
  const details=new Set();
  for(let i=0;i<60;i++) {
    Object.assign(frame,{x:i%5,y:Math.floor(i/5)%5,stepCount:i+1});
    const detail=localDetail(address,frame);
    assert.ok(detail,key);
    assert.equal(detail,localDetail(address,{...frame,stepCount:i+91}));
    details.add(detail);
    const line=narrate(address,frame,1,i>=25,poi);
    assert.equal(line===null,stepKind(frame,1,i>=25)==='quiet');
    if(!line) continue;
    assert.ok(!recent.includes(line),line);
    recent.unshift(line);
    recent.length=Math.min(recent.length,4);
  }
  assert.equal(details.size,poi?2:3,key);
}

test('all regional words and all fifteen floors supply stable details without recent echoes',()=>{
  for(const key of Object.values(catalog).flat()) checkWalk(parseAddress(key));
  let count=0;
  for(const poi of Object.values(POIS)) for(let page=1;page<=poi.pages;page++) {
    checkWalk(parseAddress(defaults.swamp),poi,page);
    count++;
  }
  assert.equal(count,15);
});

test('a practice walk is repeatable and familiar ground preserves every quiet step',()=>{
  for(const key of Object.values(defaults)) {
    const address=parseAddress(key);
    const first=sampleWalk(address);
    const again=sampleWalk(address,null,1,true);
    assert.equal(first.length,12);
    assert.deepEqual(first,sampleWalk(address));
    assert.notDeepEqual(first,sampleWalk(address,null,1,false,2));
    assert.ok(first.every((line,i)=>line || !again[i]));
    assert.ok(again.filter(Boolean).length<first.filter(Boolean).length);
  }
});
