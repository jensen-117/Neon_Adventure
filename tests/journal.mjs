import {interact} from '../engine.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, deployToBiome, enterPoiOrDeeper, moveForward, retreatLayer,
  getFrameTitle, getActiveFrame, turnLeft } from '../engine.js';
import { landmarks, inspectChart, inspectCell } from '../atlas.js';
import { defaults, parseAddress } from '../addresses.js';
import { snapshot, begin, validate } from '../cartridge.js';
import { pack, unpack } from '../transfer.js';
import { annotate } from '../journal.js';

const key = defaults.swamp;
const tree = key+'@5,2';
const cross = () => deployToBiome(createInitialState(),parseAddress(key)).state;
const walk = (s,route) => [...route].reduce((a,step) =>
  ({D:s=>interact(s,'drain'),F:moveForward,L:turnLeft,E:enterPoiOrDeeper,B:retreatLayer}[step](a).state),s);

test('remote charts omit unseen landmarks, passages and floors', () => {
  const s = walk(cross(),'FFFE');
  const saved = structuredClone(s);
  const surface = inspectChart(s.world,key);
  assert.equal(surface.grid[3][2],null);
  assert.equal(inspectCell(s.world,surface,2,3,true),'Uncharted territory.');
  assert.match(inspectCell(s.world,surface,5,2,true),/Great Cypress/);
  const floor = inspectChart(s.world,getActiveFrame(s).key);
  assert.equal(floor.grid.flat().filter(Boolean).length,1);
  assert.equal(inspectChart(s.world,tree+'/2'),null);
  assert.deepEqual(s,saved);
});

test('annotations follow the individual tree, adventurer and checkpoint through export',async () => {
  const s = walk(cross(),'FFFEFFDFFE');
  const before = snapshot(s,defaults);
  let a = annotate(s,tree,'nickname','Old Crooked');
  assert.match(getFrameTitle(getActiveFrame(a),a.world),/Old Crooked · Tier II/);
  a = annotate(a,key,'favorite',true);
  a = annotate(a,key,'note','a'.repeat(500));
  a = annotate(a,tree,'note','b'.repeat(250));
  a = walk(a,'BBLFFFLF');
  const b = annotate(s,tree,'nickname','Second Home');
  assert.equal(landmarks(b.world,key)[0].name,'Second Home');
  const book = {...begin('Alden',snapshot(a,defaults)),manual:before};
  const copy = await unpack(pack(book).blob);
  assert.deepEqual(copy.current.state.world.journal,a.world.journal);
  assert.equal(copy.manual.state.world.journal,undefined);
  assert.deepEqual(landmarks(copy.current.state.world,key).map(t=>t.name),['Old Crooked','Great Cypress']);
  assert.equal(landmarks(annotate(a,tree,'nickname','').world,key)[0].name,'Great Cypress');
  assert.equal(annotate(a,key,'favorite',false).world.journal[key].note.length,500);
});

test('reject annotations outside the discovered world and malformed imports', () => {
  const s = walk(cross(),'FFF');
  assert.equal(annotate(s,tree,'nickname','x'.repeat(24)).world.journal[tree].nickname.length,24);
  for (const [id,entry] of [[tree,{nickname:'x'.repeat(25)}],[tree,{note:'a'.repeat(251)}],
    [tree,{favorite:true}],[key,{nickname:'bad\nname'}],[key,{note:'x'.repeat(501)}],
    [key+'@2,3',{note:'unseen'}],[key+'@5,4',{note:'empty'}],[defaults.forest,{favorite:true}]]) {
    const book = begin('Alden',snapshot(structuredClone(s),defaults));
    book.current.state.world.journal = {[id]:entry};
    assert.throws(()=>validate(book));
  }
});
