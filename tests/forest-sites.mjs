import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {catalog,defaults,parseAddress} from '../addresses.js';
import {activity} from '../dressing.js';
import * as e from '../engine.js';
import {objectAt} from '../interactions.js';
import {routes,passage,solid,capacity,progress} from '../passages.js';
import {melody,curtain} from '../forest-sites.js';
import {inspectChart,inspectCell} from '../atlas.js';
import {begin,advance,snapshot,validate} from '../cartridge.js';
import {pack,unpack} from '../transfer.js';

const frame=e.getActiveFrame,glade='forest/verdant/canopied/glade';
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
const play=(s,t)=>e.interact(go(s,t.at%5+',2'),'sound').state;
const open=(key,at)=>enter(cross(key),at);
const solve=s=>melody(frame(s).siteKey).reduce(play,s);

test('All new forest routes, all six songs and every partial state',t=>{
  const counts={},orders=new Set();
  for(const key of catalog.forest){
    const surface=e.generateOverworldFrame(parseAddress(key));
    for(const {poiId:id,siteKey:site} of surface.grid.flat()){
      if(!['enchanted_copse','old_growth'].includes(id))continue;
      counts[id]=(counts[id]??0)+1;
      const floor=n=>e.generatePoiFrame('forest',id,site,n);
      const f=floor(1),second=floor(2);
      assert.equal(routes(second).size,capacity(second));
      assert.ok(routes(second).has('2,2')||routes(second).has('2,1'));
      if(id==='old_growth'){
        assert.equal(routes(f).size,capacity(f));
        for(const at of ['2,0','0,2']) assert.ok(routes(f).has(at));
        for(const at of ['2,3','2,1','2,0']) assert.ok(routes(second).has(at));
        continue;
      }
      const tune=melody(site);
      assert.equal(new Set(tune).size,3);
      if(activity(site)==='simple'){
        assert.equal(routes(f).size,capacity(f));
        continue;
      }
      orders.add(tune.map(x=>x.note).join('/'));
      for(let i=0;i<=3;i++){
        const before={...f,changes:{song:i}};
        const places=routes(before);
        assert.equal(places.size,capacity(before)-Number(i<3));
        assert.equal(places.has('2,0'),i===3);
        assert.equal(passage(before,'S',2,0).kind,i===3?'clear':'closed-edge');
        for(const flower of tune){
          const x=flower.at%5;
          assert.ok(places.has(x+',2'));
          const here={...before,x,y:2};
          const state={stack:[here],world:{charts:{[f.key]:here}}};
          const after=frame(e.interact(state,'sound').state);
          assert.equal(after.changes.song,i===3?3:flower===tune[i]?i+1:0);
        }
      }
    }
  }
  assert.equal(orders.size,6);
  t.diagnostic(JSON.stringify(counts));
});

test('Two notes survive retreat, import and return. Wrong note resets, solved gate stays open and the duet rewinds',async()=>{
  let s=open(glade,'5,2');
  const tune=melody(frame(s).siteKey);
  const stone=go(s,'2,3');
  assert.match(e.inspectSurroundings(stone).cue,/high · middle · low/);
  assert.equal(e.interact(stone,'cancel').state,stone);
  const blocked=go(s,'2,1');
  assert.equal(passage(frame(blocked),'N').kind,'closed-edge');
  const two=play(play(s,tune[0]),tune[1]);
  const save=book(two);
  const copy=await unpack(pack(save).blob);
  const away=e.returnToCity(copy.current.state);
  const other=enter(cross(glade,away),'3,0');
  assert.deepEqual(frame(other).changes,{});
  s=enter(cross(glade,e.returnToCity(other)),'5,2');
  assert.equal(frame(s).changes.song,2);
  assert.equal(frame(play(s,tune[0])).changes.song,0);
  const last=play(s,tune[2]);
  assert.ok(!curtain(frame(last)));
  assert.equal(frame(play(last,tune[1])).changes.song,3);
  const garden=go(enter(last,'2,0'),'2,2');
  const duet=e.interact(garden,'middle').state;
  const saved=await unpack(pack(advance({...save,manual:save.current},snapshot(duet,defaults))).blob);
  assert.equal(frame(saved.current.state).changes.duet,'middle');
  assert.equal(frame(saved.manual.state).changes.song,2);
  const parent=frame(last).key;
  saved.current.state.world.charts[parent].changes.song=2;
  assert.throws(()=>validate(saved));
  const quiet=open(glade,'0,9');
  assert.equal(curtain(frame(quiet)),false);
  validate(book(play(quiet,tune[2])));
});

test('Lamplighter choices, linked mouths, hidden intervening roots, both directions and a full chart',async()=>{
  for(const action of ['hold','tie','cancel']){
    let s=go(open(defaults.forest,'2,3'),'0,2');
    const repaired=e.interact(s,action).state;
    if(action==='cancel')assert.equal(s,repaired);
    else assert.equal(frame(repaired).changes.repair,action);
    s=go(enter(repaired,'2,0'),'2,3');
    assert.equal(objectAt(s.world,frame(s)).glyph,'○');
    const through=e.interact(s,'crawl').state;
    assert.equal(through.stack.length,s.stack.length);
    assert.deepEqual(frame(through).visited,['2,4','2,3','2,1']);
    assert.deepEqual(frame(s).visited,['2,4','2,3']);
    const chart=inspectChart(through.world,frame(through).key);
    assert.equal(chart.grid[2][2],null);
    assert.match(inspectCell(through.world,chart,2,1),/C4/);
    assert.match(inspectCell(through.world,chart,2,3),/C2/);
    const copy=(await unpack(pack(book(through)).blob)).current.state;
    assert.equal(frame(e.interact(copy,'crawl').state).y,3);
    const view=go(copy,'2,0');
    if(action==='hold')assert.match(e.inspectSurroundings(view).cue,/shoulder/);
    assert.match(e.interact(view,'linger').line,/hundred/);
    let all=view;
    for(const cell of routes(frame(view)).keys()) all=go(all,cell);
    assert.equal(progress(frame(all)),'100%');
    validate(book(all));
  }
});
test('Four local tales only color real encounters',()=>{
  for(const [key,at,fragment] of [['forest/verdant/canopied/hollow','6,6',/empty patch/],['forest/verdant/tangled/thicket','3,1',/lenses/]]){
    const s=e.interact(go(open(key,at),'0,2'),'tie').state;
    assert.match(e.interact(s,'watch').line,fragment);
  }
  const echo=open('forest/rustling/damp/woods','2,0');
  const tone=melody(frame(echo).siteKey)[0];
  const answer=e.interact(go(echo,tone.at%5+',2'),'sound');
  assert.match(answer.line,/echo/);
  assert.equal(frame(answer.state).changes.song,1);
  const wing=go(enter(solve(open('forest/verdant/brambly/thicket','2,1')),'2,0'),'2,2');
  assert.match(e.interact(wing,'high').line,/return rune/);
});
test('D5a export in future roots keeps open floors while a new site upgrades',async()=>{
  const old=await unpack(new Blob([await readFile(new URL('./fixtures/d5a-forest.json',import.meta.url))]));
  assert.equal(old.format,4);
  const s=old.current.state,f=frame(s);
  assert.equal(capacity(f),25);
  assert.ok(solid({...f,layoutVersion:5},f.x,f.y));
  const upper=enter(s,'2,0');
  assert.equal(capacity(frame(upper)),25);
  const next=enter(cross(defaults.forest,e.returnToCity(upper)),'2,3');
  assert.equal(frame(next).layoutVersion,5);
  validate(advance(old,snapshot(next,defaults)));
});
