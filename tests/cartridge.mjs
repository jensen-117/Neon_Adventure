import {interact} from "../engine.js";
import test from 'node:test';
import assert from 'node:assert/strict';
import { begin, snapshot, advance, validate } from '../cartridge.js';
import { createInitialState, deployToBiome, moveForward, enterPoiOrDeeper, returnToCity } from '../engine.js';
import { defaults, parseAddress } from '../addresses.js';

test('serialized adventure restores separate checkpoints and rejects broken paths', () => {
  let state = createInitialState();
  const start = snapshot(state,defaults);
  let b = { ...begin('David',start), manual:start };
  const cross = s => deployToBiome(s,parseAddress(defaults.swamp)).state;
  const next = s => {
    state = s;
    b = advance(b,snapshot(s,defaults));
  };
  next(cross(state));
  for (let i=0; i<3; i++) next(moveForward(state).state);
  next(enterPoiOrDeeper(state).state);
  b = { ...b, quick:b.current };
  for (let i=0; i<4; i++) {
    if(i===2) next(interact(state,'drain').state);
    next(moveForward(state).state);
  }
  next(enterPoiOrDeeper(state).state);
  const tier = b.current;
  next(returnToCity(state));
  const saved = JSON.parse(JSON.stringify(b));
  assert.deepEqual(validate(saved),b);
  assert.equal(saved.manual.state.stack.length,0);
  assert.equal(saved.quick.state.stack.length,2);
  assert.deepEqual(saved.autos[1].state,tier.state);
  assert.deepEqual(saved.autos.map(s=>s.event),['Returned','Entered','Entered']);
  assert.deepEqual(cross(saved.current.state).stack[0].grid,tier.state.stack[0].grid);
  for (const format of [0, 100]) assert.throws(() => validate({...saved,format}));
  saved.autos[1].state.stack[1].x = 999;
  assert.throws(() => validate(saved));
});
