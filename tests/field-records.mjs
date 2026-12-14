import test from 'node:test';
import assert from 'node:assert/strict';
import {catalog,defaults,parseAddress} from '../addresses.js';
import {atlasPage} from '../atlas.js';
import {annotate} from '../journal.js';
import {createInitialState,deployToBiome,returnToCity,moveForward,enterPoiOrDeeper,getViewportScene} from '../engine.js';
import {recordFinding,readFinding} from '../field-records.js';
import {peculiarity} from '../peculiarities.js';
import {visualIds} from '../phenomena.js';
import {portrait} from '../landscape.js';
import {createVistaRenderer} from '../vistas.js';
import {begin,snapshot,validate} from '../cartridge.js';
import {pack,unpack} from '../transfer.js';
import {gateView,ALIGNED} from '../aperture.js';

const cross=(key,s=createInitialState())=>deployToBiome(s,parseAddress(key)).state;
const index=s=>atlasPage(s.world,false,'Fern').items.find(row=>row.name==='Peculiarities')?.open();
const note=s=>recordFinding(s,peculiarity(s.address));
const pool='swamp/stagnant/brackish/slough';

test('one field observation links two regions, a renamed tree and the actual first floor',async()=>{
  const unseen=cross(pool);
  const before=snapshot(unseen,defaults);
  assert.equal(index(unseen),undefined);
  const inside=enterPoiOrDeeper(moveForward(unseen).state).state;
  let s=note(inside);
  assert.equal(note(s),s);
  s=annotate(s,pool+'@5,4','nickname','Puddles');
  s=annotate(s,pool,'nickname','Little Mirror');
  const other=catalog.swamp.find(k=>k!==pool && peculiarity(parseAddress(k))?.id==='late_reflection');
  const visited=cross(other,returnToCity(s));
  assert.equal(index(visited).items[0].open().items.length,2);
  const both=note(visited);
  const after=cross(pool,returnToCity(both));
  assert.equal(note(after),after);
  const book={...begin('Fern',snapshot(after,defaults)),quick:snapshot(s,defaults),manual:before,
    autos:[{...before,event:'Crossed'}]};
  const restored=await unpack(pack(book).blob);
  assert.equal(index(restored.manual.state),undefined);
  assert.equal(index(restored.autos[0].state),undefined);
  assert.equal(index(restored.quick.state).items[0].subtitle,'1 region');
  const entries=index(restored.current.state).items;
  assert.deepEqual(entries.map(i=>i.name),['The Late Reflection','Back']);
  assert.equal(entries[0].subtitle,'2 regions');
  const first=entries[0].open().items[0];
  assert.equal(first.name,'Little Mirror');
  assert.match(first.subtitle,/Stagnant Brackish Slough.*Puddles.*F5.*Tier I.*pool/);
  assert.equal(first.open().route.region,pool);
  assert.ok(!readFinding(unseen.world,pool));
});

test('old adventures load, invalid IDs, unrelated regions and unvisited floors fail closed',()=>{
  const s=cross(pool);
  const book=begin('Fern',snapshot(s,defaults));
  validate(book);
  for(const finding of [null,{id:'uninvited',place:pool},{id:'late_reflection',place:defaults.swamp},
      {id:'late_reflection',place:pool+'@5,4/1'},{id:'late_reflection',place:pool+'@5,4'}]) {
    const copy=structuredClone(book);
    copy.current.state.world.regions[pool].finding=finding;
    assert.throws(()=>validate(copy));
  }
});

test('all six effects remain continuous while turning and stay out of the Gate',()=>{
  let image;
  const draw=createVistaRenderer({getContext:()=>({
    createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
    putImageData:f=>{ image=Buffer.from(f.data); },
  })});
  const paint=(scene,pan=0,tick=0)=>{draw(scene,pan,0,tick);return image;};
  const seen=new Set();
  for(const key of Object.values(catalog).flat()) {
    const address=parseAddress(key),story=peculiarity(address);
    if(!story) continue;
    const scene=getViewportScene(cross(key));
    assert.equal(gateView(address,ALIGNED).destination.phenomenon,undefined);
    if(!visualIds.has(story.id)) {
      assert.equal(scene.phenomenon,undefined);
      continue;
    }
    seen.add(story.id);
    assert.equal(scene.phenomenon,story.id);
    const still=paint(scene),east=paint(scene,36);
    assert.ok(still.equals(paint(scene,144)));
    for(let y=0;y<48;y++) {
      const offset=y*96*4;
      assert.ok(still.subarray(offset+144,offset+384).equals(east.subarray(offset,offset+240)),key);
    }
    const off={...scene,phenomenon:undefined};
    assert.ok([0,4,9,17].some(t=>!paint(scene,0,t).equals(paint(off,0,t))),key);
    for(const interior of Object.keys(story.inside)) {
      const [id,tier]=interior.split('/');
      const view=portrait(key,id,null,Number(tier)||1,0);
      assert.ok(!paint(view).equals(paint({...view,phenomenon:story.id})),key);
    }
  }
  assert.deepEqual(seen,visualIds);
});
