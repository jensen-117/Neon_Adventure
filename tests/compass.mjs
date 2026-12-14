import {catalog,parseAddress} from '../addresses.js';
import {routes} from '../passages.js';
import {createInitialState,deployToBiome} from '../engine.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {practiceWalk} from '../compass-preview.js';
import {localChart,chartArt} from '../compass.js';
import {moveForward,getActiveFrame,turnRight,enterPoiOrDeeper,interact,retreatLayer} from '../engine.js';

const at=(state,x,y)=>localChart(state).cells.find(c=>c.dx===x&&c.dy===y);
test('Surface is a centered crop of real travels. Hidden landmarks remain hidden.',()=>{
  const s=practiceWalk(), f=getActiveFrame(s),before=JSON.stringify(s);
  assert.deepEqual([f.x,f.y,f.facing],[5,2,'N']);
  assert.equal(localChart(s).cells.length,25);
  assert.equal(at(s,0,0).kind,'here');
  assert.equal(at(s,2,1).kind,'mark');
  assert.equal(at(s,-1,-2).kind,'fog'); // unseen Mire
  assert.equal(at(s,0,1).kind,'trail');
  assert.deepEqual(localChart(turnRight(s).state),localChart(s));
  assert.equal(JSON.stringify(s),before);
  const edge=moveForward(moveForward(s).state).state;
  assert.equal(at(edge,0,-1).kind,'outside');
  assert.equal(at(edge,0,2).kind,'mark');
  assert.equal(at(edge,0,0).kind,'here');
});
test('One press zooms, bars track a real sluice and retreat restores the surface',()=>{
  const surface=practiceWalk();
  const inside=enterPoiOrDeeper(surface).state;
  assert.equal(localChart(inside).cells.length,9);
  assert.equal(at(inside,0,1).kind,'outside');
  const roots=moveForward(inside).state;
  assert.deepEqual(localChart(roots),localChart(practiceWalk(true)));
  assert.equal(at(roots,-1,0).kind,'wall');
  assert.equal(at(roots,0,1).kind,'mark');
  const pool=moveForward(roots).state;
  assert.deepEqual(at(pool,0,0).bars.map(b=>b.d),['N','W']);
  assert.match(chartArt(localChart(pool)),/#7edcff/);
  const dry=interact(pool,'drain').state;
  assert.deepEqual(at(dry,0,0).bars,[]);
  assert.deepEqual(localChart(retreatLayer(dry).state),localChart(surface));
});

test('Each landmark keeps the compass on the actual entrance or surface',()=>{
  const seen=new Set();
  for(const key of Object.values(catalog).flat()) {
    const start=deployToBiome(createInitialState(),parseAddress(key)).state;
    const surface=getActiveFrame(start);
    for(const {x,y,poiId} of surface.grid.flat()) {
      if(!poiId||seen.has(poiId)) continue;
      seen.add(poiId);
      let s=start;
      for(const d of routes(surface).get(x+','+y)) {
        while(getActiveFrame(s).facing!==d) s=turnRight(s).state;
        s=moveForward(s).state;
      }
      const entered=enterPoiOrDeeper(s).state;
      const inside=getActiveFrame(entered).kind!=='overworld';
      assert.equal(at(entered,0,0).kind,'here',poiId);
      assert.equal(localChart(entered).size,inside?3:5);
      assert.ok(chartArt(localChart(entered)));
      if(inside) assert.deepEqual(localChart(retreatLayer(entered).state),localChart(s));
    }
    if(seen.size===8) break;
  }
  assert.equal(seen.size,8);
});
