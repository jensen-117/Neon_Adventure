import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as e from '../engine.js';
import {catalog,defaults,parseAddress} from '../addresses.js';
import {capacity,passage,progress,routes,solid,survey} from '../passages.js';
import {begin,advance,snapshot,validate} from '../cartridge.js';
import {pack,unpack} from '../transfer.js';
import {inspectChart,discoveries} from '../atlas.js';
import {listen,hearing} from '../signals.js';

const prairie='plains/sunlit/grassy/prairie',frame=e.getActiveFrame;
const cross=(key,s=e.createInitialState())=>e.deployToBiome(s,parseAddress(key)).state;
function play(s,seq){
  for(const k of seq){
    const action={F:e.moveForward,L:e.turnLeft,R:e.turnRight,B:e.turn180,E:e.enterPoiOrDeeper}[k];
    const r=action(s);
    assert.ok(r && !r.blocked,k+' on '+frame(s).key);
    s=r.state;
  }
  return s;
}
test('Every Warrens floor has one neck, one symmetric brace and a route from every square back to the exit',t=>{
  let floors=0;
  for(const key of Object.values(catalog).flat()){
    const a=parseAddress(key);
    for(const tile of e.generateOverworldFrame(a).grid.flat()){
      if(tile.poiId!=='warrens') continue;
      for(let page=1;page<=e.getPoi(tile.poiId).pages;page++){
        const f=e.generatePoiFrame(a.biome,tile.poiId,tile.siteKey,page);
        const paths=routes(f);
        assert.equal(paths.size,capacity(f),f.key);
        assert.equal(f.grid[2].filter(c=>!solid(f,c.x,c.y)).length,1);
        let braces=0;
        for(const {x,y,feature} of f.grid.flat()){
          if(feature) assert.ok(paths.has(x+','+y));
          if(solid(f,x,y)) continue;
          for(const [i,d] of e.CARDINALS.entries()){
            const q=passage(f,d,x,y);
            if(q.kind==='outside'||q.kind==='occupied') continue;
            assert.equal(passage(f,e.CARDINALS[(i+2)%4],q.x,q.y).kind,q.kind);
            if(q.kind==='closed-edge') braces++;
          }
        }
        assert.equal(braces,2);
        floors++;
      }
    }
  }
  assert.ok(floors>0);
  t.diagnostic(floors+' floors');
});
test('Bumps, blind survey, remote chart, completion and export agree',async()=>{
  let s=play(cross(prairie),'FFFFEF');
  assert.equal(progress(frame(s)),'14%');
  assert.equal(e.moveForward(s).state,s);
  assert.match(e.inspectSurroundings(s).cue,/clay/);
  s=e.turnLeft(s).state;
  assert.equal(e.moveForward(s).reason,'closed-edge');
  assert.match(e.inspectSurroundings(s).cue,/timber brace/);
  const remote=inspectChart(s.world,frame(s).key);
  assert.deepEqual(survey(remote),survey(frame(s)));
  assert.equal(remote.grid[3][1],null);
  assert.equal(survey(remote).braces.get('2,3'),'W');
  const book=begin('Ash',snapshot(s,defaults));
  const notices=[];
  for(const cell of routes(frame(s)).keys()){
    for(const dir of routes(frame(s)).get(cell)){
      while(frame(s).facing!==dir) s=e.turnRight(s).state;
      const next=play(s,'F');
      notices.push(...discoveries(s,next));
      s=next;
    }
  }
  assert.deepEqual(notices,['Floor fully charted!']);
  assert.equal(progress(frame(s)),'100%');
  const copy=await unpack(pack(advance({...book,manual:book.current},snapshot(s,defaults))).blob);
  assert.equal(progress(frame(copy.manual.state)),'14%');
  assert.equal(progress(frame(copy.current.state)),'100%');
  for(const corrupt of [
    chart=>chart.visited.push('2,2'),
    chart=>chart.layout.find(p=>p[3]==='poi_deeper').splice(0,2,2,2),
    chart=>chart.layoutVersion=999
  ]){
    const damaged=structuredClone(copy);
    corrupt(damaged.manual.state.world.charts[remote.key]);
    assert.throws(()=>validate(damaged));
  }
});
test('v0.5 export from 6d5b7ca stands in future clay. F2 stays open across floors, H6 upgrades independently',async()=>{
  const book=await unpack(new Blob([await readFile(new URL('./fixtures/v05-warrens.json',import.meta.url))]));
  assert.equal(book.format,1);
  let s=book.current.state;
  assert.equal(capacity(frame(s)),25);
  assert.ok(solid({...frame(s),layoutVersion:2},2,2));
  s=play(s,'FFLFFE');
  assert.equal(frame(s).page,2);
  assert.equal(capacity(frame(s)),25);
  s=play(cross(prairie,e.returnToCity(s)),'RFFE');
  assert.ok(capacity(frame(s))<25);
  const saved=await unpack(pack(advance({...book,manual:book.current},snapshot(s,defaults))).blob);
  assert.equal(saved.format,2);
  assert.equal(capacity(frame(saved.manual.state)),25);
  assert.equal(capacity(inspectChart(saved.current.state.world,prairie+'@5,1/2')),25);
  assert.equal(capacity(frame(saved.current.state)),capacity(frame(s)));
});
test('Surface bearings follow actual sources, respect silence and do not chart a landmark',()=>{
  const s=cross(defaults.swamp),f=frame(s),original=structuredClone(f);
  assert.match(listen(f),/Water.*north/);
  assert.match(listen(frame(play(s,'L'))),/bells.*west/);
  assert.deepEqual(f,original);
  assert.equal(listen(frame(play(s,'FFFE'))),'');
  const empty={...f,grid:f.grid.map(row=>row.map(t=>({...t,poiId:null})))};
  assert.equal(listen(empty),'');
  const hear=hearing(),near=frame(play(s,'FF')),before=frame(play(s,'F'));
  assert.equal(hear(before,near,false),null);
  assert.match(hear(before,near,true),/Water/);
  for(let stepCount=4;stepCount<30;stepCount+=2)
    assert.equal(hear(before,{...near,stepCount},true),null);
});
