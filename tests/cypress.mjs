import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {catalog,defaults,parseAddress} from '../addresses.js';
import * as e from '../engine.js';
import {treeState,crown,rumor,submerged} from '../cypress.js';
import {capacity,routes,progress,passage} from '../passages.js';
import {inspectChart,inspectCell} from '../atlas.js';
import {annotate} from '../journal.js';
import {advance,begin,snapshot,validate} from '../cartridge.js';
import {pack,unpack} from '../transfer.js';
import {travelLog} from '../travel-log.js';

const frame=e.getActiveFrame;
const bayou=defaults.swamp,site=bayou+'@5,2';
const cross=(key=bayou,s=e.createInitialState())=>e.deployToBiome(s,parseAddress(key)).state;
const make=s=>begin('Willow',snapshot(s,defaults));
function walk(s,path){
  for(const c of path){
    const action={F:e.moveForward,E:e.enterPoiOrDeeper,L:e.turnLeft,R:e.turnRight,U:e.turn180,B:e.retreatLayer}[c];
    const r=action(s);
    assert.ok(r&&!r.blocked,c+' at '+frame(s).key);
    s=r.state;
  }
  return s;
}
function doIt(s,id){
  const result=e.interact(s,id);
  assert.ok(result.line||result.kind,id);
  validate(make(result.state));
  return result.state;
}
const roots=()=>walk(cross(),'FFFEFF');
const rescued=()=>walk(doIt(walk(doIt(roots(),'drain'),'LF'),'rescue'),'UFL');
const reachLadder=s=>walk(s,'FFEFLFFRF');

test('Every Cypress has an escape, accessible controls and a stable denominator through a flood cycle',t=>{
  let trees=0;
  for(const key of catalog.swamp) {
    const region=e.generateOverworldFrame(parseAddress(key));
    for(const tile of region.grid.flat().filter(t=>t.poiId==='great_cypress')) {
      trees++;
      const floor=n=>e.generatePoiFrame('swamp',tile.poiId,tile.siteKey,n);
      const high=floor(1),low={...high,changes:{drained:true}};
      assert.equal(capacity(low),capacity(high));
      const dry=routes(high);
      assert.ok(dry.has('2,2')&&!dry.has('1,2')&&!dry.has('2,0'));
      for(const f of [low,floor(2),floor(3)])assert.equal(routes(f).size,capacity(f));
      for(const cell of routes(low).keys()){
        const [x,y]=cell.split(',').map(Number);
        assert.equal(submerged(high,x,y),!dry.has(cell));
      }
      assert.equal(passage(high,'S',2,1).water,true);
      assert.equal(passage(high,'E',1,2).water,true);
    }
  }
  assert.ok(trees);
  t.diagnostic(trees+' trees, '+trees*3+' tiers');
});

test('Leave it be, fill, rescue, refill and drain again. No extra fish. No loss of chart progress.',()=>{
  const s=roots();
  assert.equal(e.interact(s,'cancel').state,s);
  assert.equal(e.moveForward(s).state,s);
  const dry=doIt(s,'drain');
  assert.equal(e.interact(dry,'drain').state,dry);
  const fish=walk(dry,'LF');
  assert.equal(e.interact(fish,'fill').state,fish);
  const back=walk(fish,'UF');
  const high=doIt(back,'fill');
  const chart=inspectChart(high.world,frame(high).key);
  assert.match(inspectCell(high.world,chart,1,2),/Under water/);
  assert.equal(progress(chart),progress(frame(back)));
  assert.equal(e.interaction(walk(doIt(high,'drain'),'UF')).items[0].id,'rescue');
  const after=walk(doIt(doIt(rescued(),'fill'),'drain'),'LF');
  assert.equal(e.interaction(after),null);
  assert.match(e.inspectSurroundings(after).cue,/cup/);
});

test('Both ladder directions, refill, reload, rewind, independent second tree and a damaged checkpoint',async()=>{
  const first=rescued();
  const fold=reachLadder(first);
  const down=doIt(fold,'lower');
  assert.equal(e.interact(down,'lower').state,down);
  const foot=doIt(down,'down');
  const refill=doIt(walk(foot,'FF'),'fill');
  const shortcut=doIt(walk(refill,'UFF'),'up');
  assert.deepEqual([frame(shortcut).x,frame(shortcut).y],[0,2]);
  const book=advance({...make(first),manual:snapshot(first,defaults)},snapshot(shortcut,defaults));
  const saved=await unpack(pack(book).blob);
  const current=saved.current.state;
  assert.deepEqual(treeState(current.world,site),{drained:false,rescued:true,ladder:true});
  assert.deepEqual(treeState(saved.manual.state.world,site),{drained:true,rescued:true,ladder:false});
  const fromAbove=doIt(current,'down');
  const outside=doIt(fromAbove,'exit');
  const second=walk(outside,'LFFFLFE');
  assert.deepEqual(treeState(second.world,frame(second).siteKey),{drained:false,rescued:false,ladder:false});
  const again=walk(cross(bayou,e.returnToCity(second)),'FFFE');
  assert.equal(e.interaction(again).items[0].id,'up');
  doIt(again,'up');
  saved.autos[0].state.world.charts[site+'/2'].changes.ladder=false;
  assert.throws(()=>validate(saved));
});

test('Ordinary crown, rescued friend, The Uninvited, and one real driver with a nickname',()=>{
  const climb=s=>walk(s,'FFEFFFELFRFFRF');
  const ordinary=climb(doIt(roots(),'drain'));
  assert.match(crown(ordinary),/beetle/i);
  assert.doesNotMatch(crown(ordinary),/minnow/);
  const friend=climb(rescued());
  const log=travelLog(friend);
  assert.match(log.look(friend,true).entry.reply,/rain pool/);
  assert.match(log.look(friend,true).entry.reply,/considerable familiarity/);
  const other=cross('swamp/noxious/peaty/morass');
  const uncanny=climb(doIt(walk(other,'RFEFF'),'drain'));
  assert.match(crown(uncanny),/their side of the sky/);
  assert.doesNotMatch(crown(uncanny),/beetle/);
  const seen=annotate(ordinary,site,'nickname','Old Crooked');
  const merchant=walk(cross(bayou,e.returnToCity(seen)),'LF');
  assert.match(rumor(merchant),/Old Crooked.*3 north, then 1 east/);
  const bare=walk(cross(),'LF');
  assert.equal(frame(bare).visited.length,2);
  assert.match(rumor(bare),/Great Cypress/);
  assert.equal(frame(bare).visited.length,2);
  assert.equal(rumor(walk(cross('plains/sunlit/grassy/prairie'),'LFF')),undefined);
});

test('Batch A export from 009e892 stays in the original open tree across tiers and a second tree upgrades',async()=>{
  const old=await unpack(new Blob([await readFile(new URL('./fixtures/batch-a-cypress.json',import.meta.url))]));
  assert.equal(old.format,2);
  const s=old.current.state;
  assert.equal(capacity(frame(s)),25);
  const upper=walk(s,'UFLFFE');
  assert.equal(frame(upper).layoutVersion,2);
  const other=walk(upper,'BBLFFFLFE');
  assert.equal(frame(other).layoutVersion,3);
  validate(advance(old,snapshot(other,defaults)));
});
