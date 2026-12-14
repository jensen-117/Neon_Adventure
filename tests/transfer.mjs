import {interact} from "../engine.js";
import test from 'node:test';
import assert from 'node:assert/strict';
import { begin, snapshot, validate } from '../cartridge.js';
import { pack, unpack, maxBytes } from '../transfer.js';
import { catalog, defaults, parseAddress } from '../addresses.js';
import { createInitialState, deployToBiome, moveForward, enterPoiOrDeeper } from '../engine.js';

function fixture() {
  let state = createInitialState();
  const manual = snapshot(state,defaults);
  state = deployToBiome(state,parseAddress(defaults.swamp)).state;
  const crossed = { ...snapshot(state,defaults),event:'Crossed' };
  for (let n=0; n<3; n++) state = moveForward(state).state;
  state = enterPoiOrDeeper(state).state;
  const quick = snapshot(state,defaults);
  for (let n=0; n<4; n++) {
    if(n===2) state=interact(state,'drain').state;
    state = moveForward(state).state;
  }
  state = enterPoiOrDeeper(state).state;
  const second = snapshot(state,defaults);
  const current = snapshot(moveForward(state).state,defaults);
  return { ...begin('Zoë / 星',current), manual, quick, autos:[
    {...second,event:'Entered'}, {...quick,event:'Entered'}, crossed] };
}

test('six states round trip and a dated filename retains international letters', async () => {
  const b = fixture();
  const {blob,filename} = pack(b,new Date('2026-01-01T12:00:00Z'));
  assert.equal(filename,'NeonAdventure_Zoë_星_2026-01-01-12-00-00Z.json');
  const result = await unpack(blob);
  assert.deepEqual(result,b);
  assert.deepEqual(validate(JSON.parse(JSON.stringify(b))), b);
  result.name = 'A new direction';
  assert.deepEqual(await unpack(blob),b);
});

test('reject truncated, corrupted, mismatched and oversized files', async () => {
  const data = JSON.parse(await pack(fixture()).blob.text());
  const file = o => new Blob([JSON.stringify(o)]);
  await assert.rejects(unpack(new Blob(['{'])), /Cannot read/);
  await assert.rejects(unpack(file({})), /Choose/);
  await assert.rejects(unpack(file({...data,fileVersion:2})), /Incompatible/);
  await assert.rejects(unpack({...data,size:maxBytes+1}),/64 MiB/);
  data.adventure.name = 'Changed';
  await assert.rejects(unpack(file(data)),/Damaged/);
});

test('validate all snapshots, layouts, and parent paths independently of checksum', () => {
  for (const damage of [
    b => b.autos[2] = null,
    b => b.manual.rings.swamp = defaults.forest,
    b => b.quick.state.stack[0].y = 4,
    b => b.current.state.stack[2].grid[0][0].feature = 'poi_deeper',
    b => b.current.state.stack[2].grid[0][0].poiId = 'unknown',
    b => b.current.state.stack[2].facing = 'SE',
    b => b.current.state.world.charts[defaults.swamp].layout = [],
    b => b.current.state.world.charts[defaults.swamp].visited.push('50,50'),
    b => delete b.current.state.world.regions[defaults.swamp],
  ]) {
    const b = JSON.parse(JSON.stringify(fixture()));
    damage(b);
    assert.throws(() => validate(b));
  }
});

test('large journal with every destination and all six saves', async () => {
  const base = createInitialState();
  for (const key of Object.values(catalog).flat()) {
    const {world} = deployToBiome(createInitialState(),parseAddress(key)).state;
    base.world.sequence = world.sequence;
    Object.assign(base.world.regions,world.regions);
    Object.assign(base.world.charts,world.charts);
  }
  const current = snapshot(base,defaults);
  const b = {...begin('Traveler',current),manual:current,quick:current,
    autos:Array.from({length:3},()=>({...current,event:'Returned'}))};
  const {blob} = pack(b);
  console.log('Fully visited region catalog, bytes:',blob.size);
  const read = await unpack(blob);
  for (const s of [read.current, read.manual, read.quick, ...read.autos])
    assert.equal(Object.keys(s.state.world.regions).length,2025);
});
