import {interact} from "../engine.js";
import test from 'node:test';
import assert from 'node:assert/strict';
import {catalog,defaults,parseAddress} from '../addresses.js';
import {landscape,portrait,portraitTypes} from '../landscape.js';
import {observation,lookCount} from '../observation.js';
import {CARDINALS,createInitialState,deployToBiome,moveForward,turnLeft,turnRight,turn180,
  getViewportScene,getPoi,inspectSurroundings,enterPoiOrDeeper} from '../engine.js';

const cross=key=>deployToBiome(createInitialState(),parseAddress(key)).state;
function cycle(read) {
  const lines=Array.from({length:lookCount},(_,i)=>read(i));
  assert.equal(lines.length,3);
  assert.equal(new Set(lines).size,3);
  assert.equal(lines[0],read(3));
  for(const line of lines) {
    assert.match(line,/^[A-Z].*[.!?]$/);
    assert.doesNotMatch(line,/undefined|null|  |[{}]/);
    assert.ok(line.length<=142,line);
  }
  return lines;
}

test('four headings cover all rings at every address and return to the same three observations',()=>{
  for(const key of Object.values(catalog).flat()) {
    const address=parseAddress(key);
    const scene=landscape(key,5,5);
    const views=CARDINALS.map(d=>cycle(i=>observation(address,scene,d,i)));
    assert.equal(new Set(views.map(view=>view[0])).size,4);
    assert.equal(new Set(views.map(view=>view[1])).size,4);
    assert.notEqual(views[0][0],observation(address,landscape(key,5,4),'N'));
  }
});

test('all eight portraits, fifteen floors, six designs and thirteen fine details',()=>{
  const address=parseAddress(defaults.swamp);
  let pages=0;
  for(const id of portraitTypes) for(let level=0;level<=getPoi(id).pages;level++) {
    pages++;
    for(let n=0;n<6;n++) for(let detail=0;detail<13;detail++) {
      const scene=portrait(address.key,id,null,level,n);
      scene.portrait.detail=detail;
      const lines=cycle(i=>observation(address,scene,'N',i));
      if(id==='old_growth') {
        const expected={3:/Three candles/,4:/two candles/,5:/cold stub/,6:/blue flame/};
        assert.match(lines[1],expected[detail] ?? /fans of fungus/);
        if(detail!==6) assert.doesNotMatch(lines.join(' '),/blue flame/);
      }
      if(id==='enchanted_copse') assert.ok(lines[1].startsWith(['Four','Five','Six'][n%3]));
    }
  }
  assert.equal(pages,23);
});

test('LOOK keeps the adjacent cue on every layer without charting, moving or recording anything',()=>{
  let state=cross(defaults.swamp);
  function check(pattern) {
    const before=JSON.stringify(state);
    const lines=cycle(i=>{
      const info=inspectSurroundings(state,i);
      assert.match(info.cue,pattern);
      return info.detail;
    });
    assert.equal(JSON.stringify(state),before);
    return lines;
  }
  check(/Clear ground stretches north/);
  state=turnLeft(state).state;
  check(/west.*Merchant Train/);
  state=turnRight(state).state;
  const go=()=>{ state=moveForward(state).state; };
  go();
  state=turn180(state).state;
  check(/south.*return rune/);
  state=turn180(state).state;
  go();
  check(/north.*Great Cypress/);
  go();
  assert.match(check(/north/)[0],/sharply to the left/);
  const tree=state;
  go(); go();
  check(/boundary.*north/);
  state=enterPoiOrDeeper(tree).state;
  go();
  state=turn180(state).state;
  check(/south.*way back/);
  state=turn180(state).state;
  go(); go();
  check(/north lies under water/);
  state=interact(state,'drain').state;
  go();
  check(/north.*climbs higher/);
});

test('the live Old Growth flame follows the tree down and survives a return trip',()=>{
  let state=cross(defaults.forest);
  for(const action of [moveForward,moveForward,moveForward,moveForward,moveForward,turnRight,moveForward,moveForward])
    state=action(state).state;
  const inside=enterPoiOrDeeper(state).state;
  const back=moveForward(turn180(moveForward(state).state).state).state;
  for(const s of [state,inside,back]) {
    assert.equal(getViewportScene(s).sceneId,'old_growth');
    assert.match(inspectSurroundings(s,1).detail,/blue flame/);
    assert.match(inspectSurroundings(s,2).detail,/shorter/);
  }
});
