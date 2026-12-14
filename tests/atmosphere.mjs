import {footing} from '../marsh-sites.js';
import {interact} from '../engine.js';
import { landscape } from "../landscape.js";
import { createHash } from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import { atmosphere } from '../atmosphere.js';
import { parseAddress, catalog, suites, defaults } from '../addresses.js';
import { CARDINALS, turnLeft, getBiome, getPoi, createInitialState, deployToBiome, getViewportScene, moveForward, turn180, enterPoiOrDeeper } from '../engine.js';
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

test('character light is independent of terrain and geography for all 2,025 addresses',()=>{
  const profiles=new Set();
  for (const key of Object.values(catalog).flat()) {
    const region=atmosphere(key);
    assert.equal(region.light,atmosphere(defaults[region.biome].replace(/\/[^/]+\//,'/'+region.character+'/')).light);
    assert.equal(region.light.palette.length,9);
    profiles.add(region.light);
  }
  assert.equal(profiles.size,27);

});

test('27 moving panoramas, repeatable over turns, renderer reuse and fresh visits',()=>{
  const draw=renderer();
  const frames=new Set();
  for (const word of Object.values(suites).flatMap(rings=>rings[0])) {
    const key=defaults[word.biome].replace(/\/[^/]+\//,'/'+word.id+'/');
    const state=cross(key);
    const before=structuredClone(state);
    const scene=getViewportScene(state);
    const first=draw(scene);
    frames.add(first.toString('base64'));
    assert.ok(first.every((v,i)=>i%4!==3 || v===255));
    assert.ok(!first.equals(draw(scene,0,0,5)),word.id);
    assert.ok(first.equals(draw(scene,0,19)),word.id);
    assert.ok(!first.equals(draw(landscape(key,5,4))),word.id);
    const east=draw(scene,36);
    for (let y=0;y<48;y++) {
      const start=y*96*4;
      assert.ok(first.subarray(start+36*4,start+96*4).equals(east.subarray(start,start+60*4)));
    }
    assert.ok(first.equals(draw(getViewportScene(cross(key)),-144)));
    assert.deepEqual(state,before);
  }
  assert.equal(frames.size,27);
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

test('every combination across all three biomes has a distinct scene even with identical cell accents',()=>{
  const draw=renderer(), seen=new Set(), comparisons=new Map();
  const {cell}=landscape(defaults.swamp,5,5);
  for(const key of Object.values(catalog).flat()) {
    const scene={...landscape(key,5,5),cell};
    const frame=draw(scene);
    assert.ok(frame.every((v,i)=>i%4!==3 || v===255));
    const hash=createHash('sha256').update(frame).digest('hex');
    // Hold the two other rings and all foreground accents constant.
    for(let ring=0;ring<3;ring++) {
      const parts=key.split('/');
      parts[ring+1]='*';
      const group=parts.join('/');
      if(!comparisons.has(group)) comparisons.set(group,new Set());
      const images=comparisons.get(group);
      assert.ok(!images.has(hash),'Indistinguishable '+key+' in '+group);
      images.add(hash);
    }
    seen.add(hash);
    assert.ok(frame.equals(draw(scene,144)),key);
  }
  assert.equal(seen.size,2025);
  assert.equal(comparisons.size,693);
  for(const [group,images] of comparisons) {
    const parts=group.split('/');
    assert.equal(images.size,suites[parts[0]][parts.indexOf('*')-1].length,group);
  }
});

for(const biome of Object.keys(defaults)) test(biome+' F5 scenery returns after backtracking, new adventures and a reload',()=>{
  const draw=renderer();
  const start=cross(defaults[biome]);
  const f5=moveForward(start).state;
  const picture=s=>draw(getViewportScene(s),0,s.stack.at(-1).stepCount,4);
  const forward=moveForward(f5).state;
  const again=turn180(moveForward(turn180(forward).state).state).state;
  assert.notEqual(f5.stack.at(-1).stepCount,again.stack.at(-1).stepCount);
  assert.ok(picture(f5).equals(picture(again)));
  assert.ok(picture(f5).equals(picture(JSON.parse(JSON.stringify(again)))));
  assert.ok(picture(f5).equals(picture(moveForward(cross(defaults[biome])).state)));
  assert.ok(!picture(f5).equals(picture(start)));
  assert.ok(!picture(f5).equals(picture(forward)));
});

test('a single Reach across the full panorama, with a broad southern bank',()=>{
  const draw=renderer();
  const scene=landscape('plains/restless/dusty/reach',5,5);
  const colors=scene.atmosphere.light.palette;
  function countShoreEdges(pan) {
    const frame=draw(scene,pan,0,5);
    // At the first row below the horizon the northern spit has two golden
    // edges. The opposite bank must not grow a second pair of converging lines.
    let edges=0;
    for(let x=0;x<96;x++) {
      const i=(26*96+x)*4;
      if(colors[6].every((v,k)=>frame[i+k]===v)) edges++;
    }
    return edges;
  }
  assert.deepEqual([0,36,72,108].map(countShoreEdges),[2,2,0,2]);
});

test('all four views share their overlap, including intermediate pans and the west seam',()=>{
  const draw=renderer();
  for(const key of Object.values(catalog).flat()) {
    const scene=landscape(key,5,5);
    const north=draw(scene,0,0,5);
    // The game animates a left turn through negative fractional offsets.
    assert.ok(draw(scene,-10.6,0,5).equals(draw(scene,133,0,5)),key);
    let prev=north, last=0;
    for(const pan of [36,72,108,133,144]) {
      const frame=draw(scene,pan,0,5);
      const shift=(pan-last)*4;
      for(let row=0;row<48;row++) {
        const left=row*96*4, right=left+96*4;
        assert.ok(prev.subarray(left+shift,right).equals(frame.subarray(left,right-shift)),key+' at '+pan);
      }
      if(pan===144) assert.ok(north.equals(frame),key);
      last=pan;
      prev=frame;
    }
  }
});

test('Cypress identity survives naming, ascent, export and withdrawal',async()=>{
  const {turnLeft,retreatLayer}=await import('../engine.js');
  const {annotate}=await import('../journal.js');
  const {begin,snapshot}=await import('../cartridge.js');
  const {pack,unpack}=await import('../transfer.js');
  const walk=(state,path)=>[...path].reduce((s,k)=>
    ({D:s=>interact(s,'drain'),F:moveForward,E:enterPoiOrDeeper,L:turnLeft,B:retreatLayer}[k](s).state),state);
  const f3=walk(cross(defaults.swamp),'FFF');
  const c4=walk(f3,'LFFFLF');
  const draw=renderer(), first=getViewportScene(f3);
  const named=annotate(f3,defaults.swamp+'@5,2','nickname','Old Crooked');
  assert.match(getViewportScene(named).title,/Old Crooked/);
  assert.ok(draw(first).equals(draw(getViewportScene(named))));
  assert.ok(!draw(first).equals(draw(getViewportScene(c4))));
  const views=new Set();
  let s=named;
  for(const [level,route] of ['','E','FFDFFE','FFFE'].entries()) {
    s=walk(s,route);
    const art=getViewportScene(s);
    assert.deepEqual(art.portrait,{...first.portrait,level});
    views.add(draw(art).toString('base64'));
  }
  assert.equal(views.size,4);
  const copy=await unpack(pack(begin('David',snapshot(s,defaults))).blob);
  assert.deepEqual(getViewportScene(copy.current.state),getViewportScene(s));
  assert.ok(draw(first).equals(draw(getViewportScene(walk(copy.current.state,'BBB')))));
});

test('landmark designs and terrain render distinctly with outdoor geography excluded',async()=>{
  const {portrait,portraitTypes,sampleCount}=await import('../landscape.js');
  const draw=renderer();
  for(const id of portraitTypes) {
    for(const biome of Object.keys(suites).filter(b=>getBiome(b).poiPool.includes(id))) {
      for(let level=0;level<=(getPoi(id).pages ?? 0);level++) {
        const paint=(key,i)=>draw(portrait(key,id,null,level,i)).toString('base64');
        const key=defaults[biome];
        const variations=Array.from({length:sampleCount},(_,i)=>paint(key,i));
        assert.equal(new Set(variations).size,sampleCount);
        const change=(index,w)=>key.split('/').map((v,i)=>i===index?w.id:v).join('/');
        for(const index of [1,2,3]) {
          const shots=suites[biome][index-1].map(w=>paint(change(index,w),1));
          assert.equal(new Set(shots).size,index===3 ? 1 : 9,[biome,id,level,index].join('/'));
        }
      }
    }
  }
});

test('Landmarks keep their identity through entry, descent and retreat',async()=>{
  const {turnLeft,turnRight,retreatLayer}=await import('../engine.js');
  const actions={P:s=>interact(s,footing(s.stack.at(-1))),S:s=>interact(s,'sound'),F:moveForward,E:enterPoiOrDeeper,L:turnLeft,R:turnRight,U:turn180,B:retreatLayer};
  const draw=renderer();
  for(const [id,path,steps,key=defaults.swamp] of [
    ['old_growth','RFF',['E','FFFFE'],defaults.forest],
    ['enchanted_copse','FFF',['E','FFRFFSUFFSFFSUFFLFFE'],'forest/verdant/canopied/glade'],
    ['merchant_train','FFFRF',[],defaults.forest],
    ['wild_camp','FFLF',['E'],defaults.plains],
    ['warrens','FFFFFLFFF',['E','LFRFFFFRFFFE'],defaults.forest],
    ['warrens','FFFF',['E','LFRFFFFE'],'plains/sunlit/grassy/prairie'],
    ['blight_mire','FFFFFLF',['E','FFFFE']],
    ['wisp_fen','UFFF',['E','FFPFFE','FFFFE']]
  ]) {
    let s=cross(key);
    const walk=route=>{for(const k of route) s=actions[k](s).state;};
    walk(path);
    const first=getViewportScene(s);
    const frames=new Set();
    for(const [level,route] of ['',...steps].entries()) {
      walk(route);
      const scene=getViewportScene(s);
      assert.equal(scene.sceneId,id);
      assert.deepEqual(scene.portrait,{...first.portrait,level});
      frames.add(draw(scene).toString('base64'));
      assert.ok(!draw(scene).equals(draw(scene,0,0,7)));
    }
    assert.equal(frames.size,(getPoi(id).pages ?? 0)+1);
    walk('B'.repeat(steps.length));
    assert.ok(draw(first).equals(draw(getViewportScene(s))));
  }
});

test('Old Growth brackets keep their wax and repeat the travelling light',async()=>{
  const {candleStyle,wickLit}=await import('../shelves.js');
  const {portrait}=await import('../landscape.js');
  const samples=Array.from({length:6},(_,i)=>portrait(defaults.forest,'old_growth',null,0,i));
  assert.deepEqual(samples.map(s=>candleStyle(s.portrait.detail)),['wild','wild','lit','partial','spent','relay']);
  for(let t=0;t<42;t++) {
    const on=style=>[0,1,2].filter(i=>wickLit(style,i,t));
    assert.deepEqual(on('relay'),[Math.floor(t/7)%3]);
    assert.deepEqual(on('lit'),[0,1,2]);
    assert.deepEqual(on('partial'),[0]);
    assert.deepEqual(on('spent'),[]);
  }
  // H1 in Verdant Canopied Woods. Revisit after walking off the site.
  const {turnRight}=await import('../engine.js');
  const draw=renderer();
  let s=cross(defaults.forest);
  for(const action of [moveForward,moveForward,moveForward,moveForward,moveForward,turnRight,moveForward,moveForward])
    s=action(s).state;
  const first=getViewportScene(s);
  assert.equal(first.sceneId,'old_growth');
  assert.equal(candleStyle(first.portrait.detail),'relay');
  const inside=getViewportScene(enterPoiOrDeeper(s).state);
  assert.deepEqual(inside.portrait,{...first.portrait,level:1});
  const again=getViewportScene(moveForward(turn180(moveForward(s).state).state).state);
  for(const t of [0,7,14]) assert.ok(draw(first,0,0,t).equals(draw(again,0,0,t)));
});

test('all addresses restore a west-facing view after a detour and a portable save',async()=>{
  const {begin,snapshot}=await import('../cartridge.js');
  const {pack,unpack}=await import('../transfer.js');
  const draw=renderer();
  const picture=s=>{
    const frame=s.stack.at(-1);
    assert.equal(frame.facing,'W');
    return draw(getViewportScene(s),36*CARDINALS.indexOf(frame.facing),frame.stepCount,11);
  };
  let surfaces=0, sites=0;
  for(const key of Object.values(catalog).flat()) {
    const first=turnLeft(moveForward(cross(key)).state).state;
    const scene=getViewportScene(first);
    if(scene.portrait) sites++;
    else surfaces++;
    const before=picture(first);
    // F5 → E5 → F5. Keep landmarks in the sample when they occupy F5.
    const back=[moveForward,turn180,moveForward,turn180].reduce((s,act)=>act(s).state,first);
    assert.deepEqual(getViewportScene(back),scene,key);
    assert.ok(picture(back).equals(before),key);
    const book=begin('Fern',snapshot(back,{...defaults,[key.split('/')[0]]:key}));
    const restored=(await unpack(pack(book).blob)).current.state;
    assert.deepEqual(getViewportScene(restored),scene,key);
    assert.ok(picture(restored).equals(before),key);
  }
  assert.ok(surfaces && sites);
  assert.equal(surfaces+sites,2025);
});

test('the iris shows only the upright arrival landscape for all 2,025 addresses',async()=>{
  const {gateView,TUNING,ALIGNED}=await import('../aperture.js');
  const draw=renderer();
  const images=[new Set(),new Set()];
  for(const key of Object.values(catalog).flat()) {
    const address=parseAddress(key);
    const arrival=getViewportScene(cross(key));
    const original=draw(landscape(key,5,5),0,0,5);
    for(const stage of [TUNING,ALIGNED]) {
      const view=gateView(address,stage);
      assert.equal(view.destination.phenomenon,undefined);
      assert.deepEqual(view.destination.cell,arrival.cell,key);
      assert.deepEqual(view.destination.atmosphere,arrival.atmosphere,key);
      assert.equal(view.destination.sceneId,address.biome);
      const gate=draw(view,0,0,5);
      images[stage-1].add(createHash('sha256').update(gate).digest('hex'));
      // Verify samples across the opening, independently of the rim and stones.
      for(const [x,y] of [[0,0],[3,-8],[-4,6],[-9,1],[9,-3]]) {
        const a=4*((27+y)*96+48+x);
        const b=4*(Math.round(24+y*22/view.iris)*96+Math.round(48+x*22/view.iris));
        assert.ok(gate.subarray(a,a+4).equals(original.subarray(b,b+4)),key);
      }
    }
  }
  assert.deepEqual(images.map(set=>set.size),[2025,2025]);
});

test('iris animation follows the reels, accepts interruptions and lands on the full scene',async()=>{
  const {createIris,DORMANT,TUNING,ALIGNED,CROSSING}=await import('../aperture.js');
  const iris=createIris(), draw=renderer(), address=parseAddress(defaults.swamp);
  const sample=(stage,ms,angle=0,spin=false,still=false)=>iris.sample(address,stage,angle,spin,ms,5,still);
  const shut=sample(DORMANT,0);
  assert.equal(shut.destination,null);
  sample(TUNING,10);
  assert.equal(sample(TUNING,240).iris,10.5);
  sample(TUNING,250,1,true);
  assert.equal(sample(TUNING,520,1,true).reel,.5);
  assert.equal(sample(TUNING,655,1,true).reel,.75);
  assert.equal(sample(TUNING,790,1,true).reel,1);
  sample(TUNING,800,2,true);
  sample(ALIGNED,840,2);
  const aligned=sample(ALIGNED,1070,2);
  assert.equal(aligned.iris,13.5);
  assert.equal(aligned.reel,undefined);
  assert.equal(aligned.rotation,0);
  sample(CROSSING,1100,2);
  const arrival=draw(aligned.destination,0,0,5);
  for(let t=1110;t<1430;t+=10) {
    const frame=draw(sample(CROSSING,t,2),0,0,5);
    assert.ok(frame.every((v,i)=>i%4!==3 || v===255));
  }
  assert.ok(draw(sample(CROSSING,1430,2),0,0,5).equals(arrival));
  assert.ok(!iris.moving);
  iris.reset();
  assert.equal(sample(ALIGNED,1500,0,false,true).iris,13.5);
  assert.ok(!iris.moving);
});
