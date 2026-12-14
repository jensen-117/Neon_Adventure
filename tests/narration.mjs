import test from 'node:test';
import assert from 'node:assert/strict';
import { catalog, defaults, parseAddress, worldSize } from '../addresses.js';
import { arrival } from '../narration.js';
import { createInitialState, deployToBiome, returnToCity } from '../engine.js';
import { begin, snapshot } from '../cartridge.js';
import { pack, unpack } from '../transfer.js';

test('six distinct arrivals per address, each short, repeatable and local',()=>{
  const visits=Array.from({length:6},()=>new Set());
  for(const key of Object.values(catalog).flat()) {
    const address=parseAddress(key);
    const lines=visits.map((set,i)=>{
      const text=arrival(address,i+1);
      assert.equal(text,arrival(parseAddress(key),i+1));
      assert.match(text,/^[A-Z].*return rune.*\.$/,key);
      assert.doesNotMatch(text,/undefined|null|  |[{}]/);
      assert.ok(text.length<=160 && text.split(' ').length<=35,text);
      set.add(text);
      return text;
    });
    assert.equal(new Set(lines).size,6,key);
    assert.equal(arrival(address),lines[0]);
    assert.match(arrival(address,null),/return rune/);
  }
  for(const set of visits) assert.equal(set.size,worldSize);
});

test('the Bayou frog follows crossings through transfer and rewind',async()=>{
  const key=defaults.swamp, address=parseAddress(key);
  const cross=s=>deployToBiome(s,address).state;
  const read=s=>arrival(address,s.world.regions[key].visits);
  const first=cross(createInitialState());
  const save=pack(begin('Fern',snapshot(first,defaults))).blob;
  const next=s=>cross(returnToCity(s));
  assert.match(read(first),/unimpressed/);
  const second=next(first);
  assert.match(read(second),/makes room/);
  assert.match(read(next(second)),/smaller frog/);
  assert.equal(read(next((await unpack(save)).current.state)),read(second));
  assert.doesNotMatch(arrival(address,null),/frog/);
});
