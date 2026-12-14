import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {catalog,defaults,parseAddress} from '../addresses.js';
import {activity} from '../dressing.js';
import * as e from '../engine.js';
import {objectAt} from '../interactions.js';
import {routes,passage,solid,capacity,progress} from '../passages.js';
import {footing,marshClosed,mire} from '../marsh-sites.js';
import {inspectChart,inspectCell} from '../atlas.js';
import {begin,advance,snapshot,validate} from '../cartridge.js';
import {pack,unpack} from '../transfer.js';

const frame=e.getActiveFrame,bayou=defaults.swamp,marsh="swamp/murky/humid/marsh";
const cross=(key,s=e.createInitialState())=>e.deployToBiome(s,parseAddress(key)).state;
const book=s=>begin('Lark',snapshot(s,defaults));
function go(s,cell) {
  const path=routes(frame(s)).get(cell);
  assert.ok(path,frame(s).key+' to '+cell);
  for(const direction of path) {
    while(frame(s).facing!==direction) s=e.turnRight(s).state;
    const step=e.moveForward(s);
    assert.ok(step.moved);
    s=step.state;
  }
  return s;
}
const enter=(s,at)=>e.enterPoiOrDeeper(go(s,at)).state;
const open=(key,at)=>enter(cross(key),at);
const act=(s,id)=>e.interact(s,id).state;
const copy=async s=>(await unpack(pack(book(s)).blob)).current.state;

test('All Swamp crossings work in both directions and every dry cell can be charted',()=>{
  const count={blight_mire:0,wisp_fen:0};
  for(const key of catalog.swamp) {
    const surface=e.generateOverworldFrame(parseAddress(key));
    for(const {poiId:id,siteKey:site} of surface.grid.flat()){
      if(!Object.hasOwn(count,id))continue;
      count[id]++;
      for(let n=1;n<=e.getPoi(id).pages;n++){
        const f=e.generatePoiFrame('swamp',id,site,n);
        const closed=n===1?activity(site)!=='simple':n===2&&!mire(f)&&activity(site)==='memorable';
        assert.equal(marshClosed(f),closed);
        const path=routes(f);
        assert.ok(path.has('2,2'));
        if(closed) {
          assert.ok(!path.has('2,0'));
          assert.equal(passage(f,'S',2,1).kind,'closed-edge');
          if(mire(f)) assert.ok(path.has('1,2'));
          f.changes=mire(f)?{steam:'shelf'}:{probe:'firm'};
        }
        assert.equal(routes(f).size,capacity(f));
        assert.ok(routes(f).has('2,0'));
        f.visited=[...routes(f).keys()];
        assert.equal(progress(f),'100%');
      }
    }
  }
  assert.deepEqual(count,{blight_mire:1409,wisp_fen:1110});
});
test('A forked vent remembers either route. A whistle carries down to the nest',async()=>{
  const s=go(open(marsh,'7,2'),'1,2');
  assert.equal(act(s,'cancel'),s);
  assert.equal(act(s,'east'),s);
  const warm=act(s,'shelf');
  assert.equal(act(warm,'shelf'),warm);
  const listening=act(warm,'bone');
  for(const [a,re] of [[warm,/hot slate/],[listening,/whistles back/]]){
    const bed=go(enter(await copy(a),'2,0'),'2,2');
    assert.match(objectAt(bed.world,frame(bed)).hint,re);
    const hello=await copy(act(bed,'hand'));
    const again=go(enter(cross(marsh,e.returnToCity(hello)),'7,2'),'2,0');
    const nest=go(enter(again,'2,0'),'2,0');
    const desc=inspectCell(nest.world,inspectChart(nest.world,frame(nest).key),2,0,true);
    assert.match(desc,/footprints/);
    assert.equal(desc.includes('keys'),a===listening);
  }
  const bad=book(enter(warm,'2,0'));
  bad.current.state.world.charts[frame(s).key].changes={};
  assert.throws(()=>validate(bad));
});
test('The two tests in a rare Fen are independent. A wet boot never advances the chart',async()=>{
  let s=open('swamp/murky/humid/bog','0,2');
  for(let n=1;n<=2;n++){
    s=go(s,'2,2');
    const f=frame(s),safe=footing(f);
    const wet=act(s,safe==='west'?'east':'west');
    assert.equal(frame(wet).changes.probe,'wet');
    assert.deepEqual(frame(wet).visited,f.visited);
    assert.equal(passage(frame(wet),'N').kind,'closed-edge');
    const restored=await copy(wet);
    assert.match(objectAt(restored.world,frame(restored)).hint,new RegExp(safe));
    const firm=act(restored,safe);
    assert.equal(act(firm,'west'),firm);
    const save=await unpack(pack(advance({...book(wet),manual:book(wet).current},snapshot(firm,defaults))).blob);
    assert.equal(frame(save.manual.state).changes.probe,'wet');
    s=enter(save.current.state,'2,0');
  }
  const court=go(s,'2,2');
  const crown=go(await copy(act(court,'ferry')),'2,0');
  assert.match(objectAt(crown.world,frame(crown)).hint,/passenger.*bow/);
  const bad=book(crown);
  bad.current.state.world.charts[frame(crown).siteKey+'/2'].changes={probe:'wet'};
  assert.throws(()=>validate(bad));
});
test('A D5b save on open water retains the old layout on all three floors',async()=>{
  const old=await unpack(new Blob([await readFile(new URL('./fixtures/d5b-fen.json',import.meta.url))]));
  const s=old.current.state,f=frame(s);
  assert.equal(old.format,5);
  assert.ok(solid({...f,layoutVersion:6},f.x,f.y));
  const second=enter(s,'2,0');
  const stair=frame(second).grid.flat().find(t=>t.feature==='poi_deeper');
  const third=enter(second,stair.x+','+stair.y);
  assert.equal(capacity(frame(third)),25);
  const next=enter(cross(bayou,e.returnToCity(third)),'9,8');
  assert.equal(frame(next).layoutVersion,6);
  validate(advance(old,snapshot(next,defaults)));
});
test('Local replies follow the actual region and never solve another crossing',()=>{
  for(const [key,at,re] of [
    ['murky/humid/quagmire','0,0',/Rain vanishes/],
    ['stagnant/mossy/quagmire','1,2',/island rolls/],
    ['squelching/sodden/slough','8,9',/second hand/],
    ['stagnant/brackish/slough','3,0',/reflection/]
  ]){
    let s=open('swamp/'+key,at);
    const hot=mire(frame(s));
    for(let n=1;n<=(hot?1:2);n++){
      if(marshClosed(frame(s)))s=act(go(s,hot?'1,2':'2,2'),hot?'shelf':footing(frame(s)));
      s=enter(s,'2,0');
    }
    const greeted=act(go(s,'2,2'),hot?'hand':'ferry');
    const result=e.interact(greeted,'watch');
    assert.match(result.line,re);
    assert.equal(result.state,greeted);
  }
});
