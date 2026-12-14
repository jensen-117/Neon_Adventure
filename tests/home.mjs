import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as e from '../engine.js';
import {defaults,parseAddress,catalog} from '../addresses.js';
import {objectAt,arrivalFor} from '../interactions.js';
import {routes,passage,progress,capacity,geometry,survey,solid} from '../passages.js';
import {activity} from '../dressing.js';
import {residents} from '../camp.js';
import {begin,advance,snapshot,validate} from '../cartridge.js';
import {pack,unpack} from '../transfer.js';
import {inspectChart,inspectCell} from '../atlas.js';

const frame=e.getActiveFrame,prairie='plains/sunlit/grassy/prairie';
const cross=(key,s=e.createInitialState())=>e.deployToBiome(s,parseAddress(key)).state;
function go(s,at) {
  for(const d of routes(frame(s)).get(at)){
    while(frame(s).facing!==d) s=e.turnRight(s).state;
    const step=e.moveForward(s);
    assert.ok(step.moved);
    s=step.state;
  }
  return s;
}
const enter=(s,at)=>e.enterPoiOrDeeper(go(s,at)).state;
const roots=()=>enter(cross(prairie),'5,1');
const make=s=>begin('Nell',snapshot(s,defaults));
function act(s,id){
  assert.ok(e.interaction(s).items.some(i=>i.id===id));
  const result=e.interact(s,id);
  assert.ok(result.line);
  validate(make(result.state));
  return result;
}
test('Entire catalog has reachable hearths, stairs, stone, nursery, old escape routes and quiet visits',t=>{
  const totals={wild_camp:{},warrens:{}};
  for(const key of Object.values(catalog).flat()){
    const address=parseAddress(key);
    for(const tile of e.generateOverworldFrame(address).grid.flat()){
      const {poiId,siteKey}=tile;
      if(!totals[poiId])continue;
      const group=activity(siteKey),counts=totals[poiId];
      counts[group]=(counts[group]??0)+1;
      for(let n=1;n<=e.getPoi(poiId).pages;n++){
        const f=e.generatePoiFrame(address.biome,poiId,siteKey,n);
        const paths=routes(f);
        assert.equal(paths.size,capacity(f));
        const things=new Set();
        for(const {x,y,feature} of f.grid.flat()){
          const obj=objectAt({},f,x,y);
          if(feature) assert.ok(paths.has(x+','+y)&&!obj);
          if(obj){
            assert.ok(paths.has(x+','+y),f.key);
            things.add(obj.id);
          }
        }
        if(poiId==='wild_camp'){
          assert.ok([22,23].includes(capacity(f)));
          assert.deepEqual(things,new Set(['line','sign',group==='simple'?'cup':'kettle']));
          assert.notEqual(residents(siteKey).host,residents(siteKey).friend);
        }else{
          assert.ok(things.has(n===1?'stone':group==='simple'?'nest':'meal'));
          if(n===2&&group==='simple')continue;
          const {left,right,brace}=geometry(f);
          const opened={...f,changes:n===1?{stone:true}:{meal:'widen'}};
          for(const [x,d] of [[left,'E'],[right,'W']]){
            assert.equal(passage(f,d,x,brace).kind,'closed-edge');
            assert.equal(passage(opened,d,x,brace).kind,'clear');
          }
          assert.equal(capacity(f),capacity(opened));
        }
      }
    }
  }
  for(const counts of Object.values(totals)) {
    const sum=Object.values(counts).reduce((a,b)=>a+b,0);
    for(const [name,share] of Object.entries({simple:.5,involved:.35,memorable:.15}))
      assert.ok(Math.abs(counts[name]/sum-share)<.03);
  }
  t.diagnostic(JSON.stringify(totals));
});
test('Follow a real draft. Either side opens the same gap. Widening the nursery has independent history.',async()=>{
  const start=roots();
  assert.match(e.inspectSurroundings(start).cue,/north/);
  for(const at of ['1,3','2,3']){
    const before=go(start,at);
    assert.equal(e.interact(before,'cancel').state,before);
    const open=act(before,'push').state;
    assert.equal(progress(frame(open)),progress(frame(before)));
    assert.equal(survey(frame(open)).braces.size,0);
    assert.equal(e.interact(open,'push').state,open);
    const chart=inspectChart(open.world,frame(open).key);
    assert.equal(survey(chart).braces.size,0);
    if(at==='2,3')assert.equal(inspectCell(open.world,chart,1,3),'Uncharted territory.');
    const second=go(enter(open,'1,0'),'1,1');
    assert.match(e.inspectSurroundings(second).cue,/buttonmole/);
    for(const verb of ['split','widen','wait']){
      const after=act(second,verb).state;
      assert.equal(passage(frame(after),'E').kind,verb==='widen'?'clear':'closed-edge');
      const restored=await unpack(pack(advance({...make(before),manual:snapshot(before,defaults)},snapshot(after,defaults))).blob);
      assert.deepEqual(frame(restored.manual.state).changes,{});
      const back=enter(cross(prairie,e.returnToCity(restored.current.state)),'5,1');
      assert.ok(frame(back).changes.stone);
      assert.equal(frame(enter(back,'1,0')).changes.meal,verb);
      const other=enter(cross(prairie,e.returnToCity(after)),'7,5');
      assert.deepEqual(frame(other).changes,{});
      assert.equal(act(after,'listen').state,after);
    }
  }
});
test('A familiar kettle moves, a quiet camp pours again, and regional wildlife belongs to its address',async()=>{
  const s=go(enter(cross(defaults.plains),'4,3'),'2,2');
  assert.match(arrivalFor(s),/mushroom merchants/);
  assert.equal(e.interact(s,'cancel').state,s);
  for(const id of ['call','lift','pour']){
    const answer=act(s,id);
    assert.match(answer.line,/brass feet/);
    assert.equal(e.interact(answer.state,id).state,answer.state);
    const book=await unpack(pack(advance({...make(s),quick:snapshot(s,defaults)},snapshot(answer.state,defaults))).blob);
    const f=frame(book.current.state);
    assert.equal(f.changes.tea,id);
    assert.deepEqual(frame(book.quick.state).changes,{});
    const again=enter(cross(defaults.plains,e.returnToCity(book.current.state)),'4,3');
    assert.match(arrivalFor(again),/Two cups/);
    assert.equal(objectAt(again.world,frame(again),3,2).id,'cup');
    const side=go(again,'3,2');
    assert.equal(act(side,'sip').state,side);
    frame(book.quick.state).changes.tea='unexpected';
    assert.throws(()=>validate(book));
  }
  const quiet=go(enter(cross('plains/sunlit/grassy/pasture'),'0,1'),'2,2');
  assert.equal(act(quiet,'sip').state,quiet);
  const hare=go(enter(cross('plains/sunlit/tufted/flats'),'4,9'),'2,2');
  assert.match(act(hare,'lift').line,/white hare/);
  const echo=enter(cross('forest/verdant/canopied/grove'),'3,1');
  const tile=frame(echo).grid.flat().find(t=>objectAt(echo.world,frame(echo),t.x,t.y));
  assert.match(act(go(echo,tile.x+','+tile.y),'push').line,/Two knocks/);
});
test('Format 3 camp saved at a future tent stays open, new sites upgrade',async()=>{
  const old=await unpack(new Blob([await readFile(new URL('./fixtures/batch-b-camp.json',import.meta.url))]));
  assert.equal(old.format,3);
  const s=old.current.state,f=frame(s);
  assert.equal(f.poiId,'wild_camp');
  assert.equal(capacity(f),25);
  assert.ok(solid({...f,layoutVersion:4},f.x,f.y));
  const next=enter(cross(prairie,e.returnToCity(s)),'8,1');
  const book=advance(old,snapshot(next,defaults));
  assert.equal(validate(book).format,6);
  assert.equal(frame(next).layoutVersion,4);
  assert.equal(capacity(frame(enter(cross(defaults.plains,e.returnToCity(next)),'4,3'))),25);
});
