import test from 'node:test';
import assert from 'node:assert/strict';
import { atmosphere } from '../atmosphere.js';
import { parseAddress, catalog, suites, defaults } from '../addresses.js';
import { createInitialState, deployToBiome, getViewportScene, moveForward, enterPoiOrDeeper } from '../engine.js';
import { createVistaRenderer } from '../vistas.js';

function renderer() {
  let pixels;
  const draw = createVistaRenderer({getContext:()=>({
    createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
    putImageData:image=>{pixels=Buffer.from(image.data);}
  })});
  return (scene,pan=0,step=0,tick=0) => {
    draw(scene,pan,step,tick);
    return pixels;
  };
}
const cross = key => deployToBiome(createInitialState(),parseAddress(key)).state;

test('character light is independent of terrain and geography for every Swamp address',()=>{
  const effects=new Set();
  for (const key of catalog.swamp) {
    const region=atmosphere(key);
    assert.equal(region.light,atmosphere('swamp/'+region.character+'/humid/bayou').light);
    assert.equal(region.light.palette.length,9);
    effects.add(region.light.effect);
  }
  assert.equal(effects.size,9);
  for (const key of [defaults.plains,defaults.forest]) assert.equal(atmosphere(key).light,undefined);
});

test('nine moving panoramas, repeatable over turns, renderer reuse and fresh visits',()=>{
  const draw=renderer();
  const frames=new Set();
  for (const word of suites.swamp[0]) {
    const key='swamp/'+word.id+'/humid/bayou';
    const state=cross(key);
    const before=structuredClone(state);
    const scene=getViewportScene(state);
    const first=draw(scene);
    frames.add(first.toString('base64'));
    assert.ok(first.every((v,i)=>i%4!==3 || v===255));
    assert.ok(!first.equals(draw(scene,0,0,5)),word.id);
    assert.ok(!first.equals(draw(scene,0,1)),word.id);
    const east=draw(scene,36);
    for (let y=0;y<48;y++) {
      const start=y*96*4;
      assert.ok(first.subarray(start+36*4,start+96*4).equals(east.subarray(start,start+60*4)));
    }
    assert.ok(first.equals(draw(getViewportScene(cross(key)),-144)));
    assert.deepEqual(state,before);
  }
  assert.equal(frames.size,9);
});

test('a still mirror with moving gnats, and light carried into Great Cypress',()=>{
  const draw=renderer();
  const scene=getViewportScene(cross('swamp/stagnant/humid/bayou'));
  const water=()=>draw(scene).subarray(29*96*4,34*96*4);
  assert.ok(water().equals(draw(scene,0,0,8).subarray(29*96*4,34*96*4)));
  let s=cross(defaults.swamp);
  for(let i=0;i<3;i++) s=moveForward(s).state;
  for(const state of [s,enterPoiOrDeeper(s).state]) {
    const site=getViewportScene(state);
    assert.equal(site.sceneId,'great_cypress');
    assert.equal(site.atmosphere.character,'murky');
    const eerie={...site,atmosphere:atmosphere('swamp/eerie/humid/bayou')};
    assert.ok(!draw(site).equals(draw(eerie)));
    assert.deepEqual(draw(eerie).subarray(0,4),Buffer.from([0,0,0,255]));
  }
});
