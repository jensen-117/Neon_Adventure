// Run in a full clone. Each historical writer runs from a separate temporary tree.
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {validate} from '../cartridge.js';
import {pack,unpack} from '../transfer.js';
import {landmarks} from '../atlas.js';
import {defaults,parseAddress,suites} from '../addresses.js';
import {getActiveFrame,retreatLayer,returnToCity,deployToBiome,moveForward,enterPoiOrDeeper} from '../engine.js';

const cwd=fileURLToPath(new URL('../',import.meta.url));
const git=(...args)=>execFileSync('git',args,{cwd});
for(const revision of ['fd50d0f','e0e8248','0d4ac5c','ef1aee6']) {
  test('resume a real '+revision+' adventure under reordered rings',async t=>{
    const dir=mkdtempSync(join(tmpdir(),'neon-history-'));
    t.after(()=>rmSync(dir,{recursive:true,force:true}));
    const files=git('ls-tree','--name-only',revision).toString().split('\n').filter(f=>f.endsWith('.js'));
    for(const file of files) writeFileSync(join(dir,file),git('show',revision+':'+file));
    const old=name=>import(pathToFileURL(join(dir,name+'.js')));
    const e=await old('engine'),c=await old('cartridge'),a=await old('addresses');
    const save=s=>c.snapshot(s,a.defaults);
    const key=a.defaults.swamp;
    let s=e.createInitialState();
    const manual=save(s);
    if(files.includes('field-records.js')) {
      s=e.deployToBiome(s,a.parseAddress('swamp/stagnant/brackish/slough')).state;
      s=(await old('field-records')).recordFinding(s,(await old('peculiarities')).peculiarity(s.address));
      s=e.returnToCity(s);
    }
    s=e.deployToBiome(s,a.parseAddress(key)).state;
    const cross=save(s);
    for(let i=0;i<3;i++) s=e.moveForward(s).state;
    if(files.includes('journal.js')) {
      const {annotate}=await old('journal');
      s=annotate(s,key+'@5,2','nickname','Old Crooked');
      s=annotate(s,key,'note','Watch the roots.');
    }
    s=e.enterPoiOrDeeper(s).state;
    const quick=save(s);
    for(let i=0;i<4;i++) s=e.moveForward(s).state;
    const stairs=e.getActiveFrame(s);
    s=e.enterPoiOrDeeper(s).state;
    const tier=save(s);
    s=e.recordChange(e.moveForward(s).state,'test-chest','open');
    const book={...c.begin('Fern',save(s)),manual,quick,autos:[
      {...tier,event:'Entered'},{...quick,event:'Entered'},{...cross,event:'Crossed'}]};
    c.validate(book);
    const serialized=JSON.stringify(book);
    const file=files.includes('transfer.js') && (await old('transfer')).pack(book).blob;
    for(const ring of suites.swamp) ring.reverse();
    t.after(()=>{for(const ring of suites.swamp) ring.reverse();});
    const loaded=validate(JSON.parse(serialized));
    if(file) assert.deepEqual(await unpack(file),loaded);
    assert.deepEqual(await unpack(pack(loaded).blob),book);
    const resumed=loaded.current.state;
    assert.deepEqual(getActiveFrame(retreatLayer(resumed).state),stairs);
    const seen=landmarks(resumed.world,key).find(x=>x.position==='F3');
    assert.equal(seen.floors.length,2);
    if(!files.includes('atlas.js')) assert.equal(seen.visits,undefined);
    if(files.includes('journal.js')) assert.equal(seen.name,'Old Crooked');
    let back=deployToBiome(returnToCity(resumed),parseAddress(defaults.swamp)).state;
    for(const n of [3,4]) {
      for(let i=0;i<n;i++) back=moveForward(back).state;
      back=enterPoiOrDeeper(back).state;
    }
    const frame=getActiveFrame(back);
    assert.equal(frame.changes['test-chest'],'open');
    assert.deepEqual(frame.visited,getActiveFrame(resumed).visited);
    if(!files.includes('atlas.js')) assert.equal(landmarks(back.world,key).find(x=>x.position==='F3').visits,null);
  });
}

test('painted Gate selection follows biome identity after menu reorder',async t=>{
  const e=await import('../engine.js');
  const {createVistaRenderer}=await import('../vistas.js');
  let pixels;
  const draw=createVistaRenderer({getContext:()=>({
    createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
    putImageData:image=>{pixels=Buffer.from(image.data);}
  })});
  const wheel=()=>Object.fromEntries(e.RUNE_DESTINATIONS.map(({id},runeCursor)=>{
    const scene=e.getViewportScene({...e.createInitialState(),mode:'rune_gate',runeCursor});
    assert.equal(scene.gateBiome,id);
    draw(scene,0,0,12);
    return [id,pixels];
  }));
  const before=wheel();
  assert.equal(new Set(Object.values(before).map(b=>b.toString('hex'))).size,3);
  e.RUNE_DESTINATIONS.reverse();
  t.after(()=>e.RUNE_DESTINATIONS.reverse());
  assert.deepEqual(wheel(),before);
});
