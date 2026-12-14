import {interact} from '../engine.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, deployToBiome, enterPoiOrDeeper, moveForward, retreatLayer,
  returnToCity, turn180, turnLeft, turnRight } from '../engine.js';
import { coordinate, records, landmarks, statistics, discoveries, atlasPage } from '../atlas.js';
import { defaults, parseAddress, catalog } from '../addresses.js';
import { snapshot, begin } from '../cartridge.js';
import { pack, unpack } from '../transfer.js';

const key = defaults.swamp;
const cross = (s,k=key) => deployToBiome(s,parseAddress(k)).state;
const walk = (s,route) => [...route].reduce((a,step) =>
  ({D:s=>interact(s,'drain'),F:moveForward, R:turnRight, L:turnLeft, U:turn180, E:enterPoiOrDeeper, B:retreatLayer}[step](a).state),s);

test('first visits, chronology, distinct trees, no hidden floors, one-shot notices', () => {
  assert.deepEqual([coordinate(0,0),coordinate(9,9),coordinate(4,4)],['A1','J10','E5']);
  const start = createInitialState();
  const bayou = cross(start);
  assert.equal(discoveries(start,bayou).length,1);
  assert.deepEqual(landmarks(bayou.world,key),[]);
  const north = walk(bayou,'FFF');
  assert.match(discoveries(walk(bayou,'FF'),north)[0],/F3/);
  const again = walk(north,'UFUF');
  assert.deepEqual(discoveries(north,again),[]);
  assert.equal(landmarks(again.world,key)[0].visits,2);
  assert.equal(landmarks(north.world,key)[0].visits,1);
  const tier1 = walk(north,'E');
  const tier2 = walk(tier1,'FFDFFE');
  assert.equal(landmarks(tier1.world,key)[0].floors.length,1);
  const second = walk(tier2,'BBLFFFLF');
  const sites = landmarks(second.world,key);
  assert.deepEqual(sites.map(s=>s.position),['F3','C4']);
  assert.deepEqual(sites.map(s=>s.progress),['Tier II','Unentered']);
  assert.deepEqual(sites[0].floors.map(f=>f.explored),['38%','8%']);
  assert.deepEqual(sites.map(s=>s.first),[2,5]);
  assert.equal(statistics(second.world).sites,2);
  assert.equal(statistics(second.world).floors,2);
  const forest = cross(returnToCity(second),defaults.forest);
  const back = cross(returnToCity(forest));
  assert.equal(records(forest.world)[0].biome,'forest');
  assert.equal(records(back.world)[0].biome,'swamp');
  assert.equal(records(back.world)[0].visits,2);
  assert.equal(statistics(back.world).expeditions,3);
  assert.deepEqual(discoveries(returnToCity(forest),back),[]);
});

test('old histories project discoveries without fabricated dates or counts and rewind independently',async () => {
  const start = createInitialState();
  const before = snapshot(start,defaults);
  const legacy = walk(cross(start),'FFFEFFDFFE');
  delete legacy.world.sequence;
  delete legacy.world.regions[key].first;
  delete legacy.world.regions[key].last;
  for (const chart of Object.values(legacy.world.charts)) {
    delete chart.history;
    delete chart.sites;
  }
  const b = {...begin('Alden',snapshot(legacy,defaults)), manual:before};
  const imported = await unpack(pack(b).blob);
  const old = imported.current.state;
  assert.equal(records(old.world)[0].last,null);
  assert.equal(landmarks(old.world,key)[0].progress,'Tier II');
  assert.equal(statistics(imported.manual.state.world).sites,0);
  const next = walk(cross(returnToCity(old)),'FFFE');
  assert.equal(records(next.world)[0].first,null);
  assert.equal(records(next.world)[0].last,1);
  assert.equal(landmarks(next.world,key)[0].visits,null);
  assert.equal(landmarks(next.world,key)[0].floors[0].first,null);
  assert.equal(landmarks(next.world,key)[0].floors[0].last,3);
  assert.equal(records(old.world)[0].visits,1);
});

test('surface completion is independent of interiors and only celebrated once', () => {
  let s = walk(cross(createInitialState()),'FFFFFLFFFFFU');
  const notices = [];
  const step = k => {
    const next = walk(s,k);
    notices.push(...discoveries(s,next));
    s = next;
  };
  for(let i=0;i<10;i++) {
    for(let x=0;x<9;x++) step('F');
    if (i<9) for (const c of i%2 ? 'LFL' : 'RFR') step(c);
  }
  step('U'); step('F');
  assert.equal(statistics(s.world).complete,1);
  assert.equal(statistics(s.world).floors,0);
  assert.equal(notices.filter(n=>n.includes('fully charted')).length,1);
});

test('large catalog is paged and never includes an unvisited region', () => {
  const world = createInitialState().world;
  for(const k of catalog.forest.slice(0,28)) {
    const s = cross(createInitialState(),k);
    Object.assign(world.charts,s.world.charts);
    Object.assign(world.regions,s.world.regions);
  }
  let page = atlasPage(world,true).items[0].open();
  const names = [];
  while(page) {
    names.push(...page.items.filter(i=>i.open).map(i=>i.name));
    page = page.items.find(i=>i.name==='Next page')?.replace();
  }
  assert.deepEqual(new Set(names),new Set(catalog.forest.slice(0,28).map(k=>parseAddress(k).name)));
});
