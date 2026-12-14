import {interact} from '../engine.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { catalog, defaults, parseAddress } from '../addresses.js';
import { density, seedFor } from '../world.js';
import { generateOverworldFrame, generatePoiFrame, getPoi, getBiome,
  createInitialState, deployToBiome, moveForward, turnLeft, turnRight, getActiveFrame,
  enterPoiOrDeeper, retreatLayer, returnToCity, recordChange } from '../engine.js';

test('survey every region, site and floor', () => {
  const seeds = new Set();
  const histogram = Array(16).fill(0);
  let wild = 0;
  function unique(key) {
    const seed = seedFor(key);
    assert(!seeds.has(seed), key);
    seeds.add(seed);
  }
  for (const key of Object.values(catalog).flat()) {
    unique(key);
    const address = parseAddress(key);
    const frame = generateOverworldFrame(address);
    assert.deepEqual(generateOverworldFrame(address), frame);
    const sites = frame.grid.flat().filter(t => t.poiId);
    const roll = density(key);
    wild += roll.wild;
    assert.equal(sites.length, roll.count);
    assert(sites.length >= (roll.wild ? 1 : 4) && sites.length <= (roll.wild ? 15 : 10));
    histogram[sites.length]++;
    assert(sites.some(t => [2,3].includes(Math.abs(t.x-frame.x)+Math.abs(t.y-frame.y))));
    for (const t of sites) {
      assert(!t.feature && getBiome(t.biomeId).poiPool.includes(t.poiId));
      unique(t.siteKey);
      const pages = getPoi(t.poiId).pages;
      for (let i = 1; i <= pages; i++) {
        const floor = generatePoiFrame(t.biomeId, t.poiId, t.siteKey, i);
        unique(floor.key);
        assert.equal(floor.grid[floor.y][floor.x].feature, 'poi_exit');
        assert.equal(floor.grid.flat().filter(c => c.feature === 'poi_deeper').length, Number(i < pages));
      }
    }
  }
  assert(histogram[1] && histogram[15]);
  assert(wild > 150 && wild < 250);
  console.log({wild, histogram, uniqueSeeds: seeds.size});
});

const cross = (s, biome='swamp') => deployToBiome(s, parseAddress(defaults[biome])).state;
const enter = s => enterPoiOrDeeper(s).state;
const walk = (s, steps) => [...steps].reduce((state, key) => {
  const result = key==='D'?interact(state,'drain'):{L:turnLeft, R:turnRight, F:moveForward}[key](state);
  assert(!result.blocked);
  return result.state;
}, s);

test('Cypresses keep independent tiers through retreat, recall and a detour', () => {
  const bayou = cross(createInitialState());
  const root = walk(bayou,'FFF');
  const first = enter(root);
  const stairs = walk(first,'FFDFFR');
  const secondTier = enter(stairs);
  const marked = recordChange(walk(secondTier,'FF'), 'test-chest', 'open');
  assert.deepEqual(getActiveFrame(secondTier).changes, {});
  const down = retreatLayer(marked).state;
  assert.deepEqual(getActiveFrame(down), getActiveFrame(stairs));
  assert.deepEqual(getActiveFrame(retreatLayer(down).state), getActiveFrame(root));
  const other = enter(walk(retreatLayer(down).state,'LFFFLF'));
  assert.equal(getActiveFrame(other).poiId, 'great_cypress');
  assert.notEqual(getActiveFrame(other).key, getActiveFrame(first).key);
  assert.equal(getActiveFrame(other).visited.length, 1);
  const forest = cross(returnToCity(walk(other,'F')), 'forest');
  const back = cross(returnToCity(forest));
  assert.equal(back.world.regions[defaults.swamp].visits, 2);
  assert.deepEqual(getActiveFrame(back).visited, getActiveFrame(retreatLayer(other).state).visited);
  const again = enter(walk(back,'FFF'));
  assert.deepEqual(getActiveFrame(again).visited, getActiveFrame(stairs).visited);
  assert.deepEqual(getActiveFrame(again).changes, {drained:true});
  const tier = getActiveFrame(enter(walk(again,'FFFF')));
  assert.equal(tier.changes['test-chest'], 'open');
  assert.deepEqual(tier.visited, getActiveFrame(marked).visited);
  assert.equal(tier.y,4);
  const fresh = cross(returnToCity(cross(createInitialState(),'forest')));
  assert.deepEqual(getActiveFrame(fresh), getActiveFrame(bayou));
  const pristine = enter(walk(enter(walk(fresh,'FFF')),'FFDFF'));
  assert.deepEqual(getActiveFrame(pristine), getActiveFrame(secondTier));
});
