import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { catalog,defaults,parseAddress } from '../addresses.js';
import { getBiome,getPoi } from '../engine.js';
import { tales } from '../folklore.js';
import { encounter,peculiarity,setting } from '../peculiarities.js';
import { stepKind } from '../footsteps.js';

const addresses=Object.values(catalog).flat().sort().map(parseAddress);
const surface={kind:'overworld'};
const floor=(poiId,page)=>({kind:'poi',poiId,page});
test('the original 405 regional identities stay fixed, each tale exists and canon takes precedence',()=>{
  const assigned=[],counts={common:0,uncommon:0,exceptional:0};
  for(const address of addresses) {
    const story=peculiarity(address);
    if(!story) {
      assert.equal(encounter(address,1),null);
      continue;
    }
    assigned.push([address.key,story.id]);
    counts[story.rarity]++;
    assert.equal(peculiarity(parseAddress(address.key)),story);
  }
  assert.deepEqual(counts,{common:263,uncommon:122,exceptional:20});
  assert.equal(new Set(assigned.map(a=>a[1])).size,27);
  assert.equal(createHash('sha256').update(JSON.stringify(assigned)).digest('hex'),
    '347abe36b66dd783d2ef742e792fd14a7754492562713c69cca26eb739defccc');
  const forest=parseAddress(defaults.forest);
  assert.equal(peculiarity(forest),null);
  assert.equal(peculiarity(forest,new Map([[forest.key,'returning_leaf']])).id,'returning_leaf');
  assert.throws(()=>peculiarity(forest,new Map([[forest.key,'second_sun']])));
  const key=assigned[0][0];
  assert.equal(peculiarity(parseAddress(key),new Map([[key,null]])),null);
});

test('nine tales per biome, compatible floor text and complete, separate passages',()=>{
  for(const [biome,stories] of Object.entries(tales)) {
    const slots=new Set();
    for(const t of stories) {
      for(let i=t.slot;i<t.slot+t.width;i++) {
        assert.ok(!slots.has(i) && i>=0 && i<200);
        slots.add(i);
      }
      const lines=[t.hint,...t.steps,t.look,t.returning];
      assert.equal(lines.length,6);
      for(const [key,indoor] of Object.entries(t.inside)) {
        const [id,n]=key.split('/');
        assert.ok(getBiome(biome).poiPool.includes(id) && getPoi(id).pages>0);
        assert.ok(!n || (Number(n)>0 && Number(n)<=getPoi(id).pages));
        assert.deepEqual(setting(t,floor(id,Number(n)||1)),{steps:indoor.slice(0,2),look:indoor[2]});
        lines.push(...indoor);
      }
      for(const line of lines) {
        assert.match(line,/^[A-Z].*[.!?]$/);
        assert.ok(line.length<=130,line);
      }
      assert.equal(new Set(lines).size,lines.length);
    }
    assert.equal(slots.size,200);
    assert.deepEqual(['common','uncommon','exceptional'].map(r=>stories.filter(t=>t.rarity===r).length),[5,3,1]);
  }
});

test('quiet slots survive, three signs rotate and recognition is deliberate and one-time',()=>{
  for(const address of addresses) {
    const story=peculiarity(address);
    if(!story) continue;
    const signs=encounter(address,1);
    assert.equal(signs.investigate(surface,false),null);
    const found=signs.investigate(surface,true);
    assert.ok(found.first && found.detail===story.look);
    assert.equal(signs.investigate(surface,true),null);
    const seen=[];
    let previous=0;
    for(let i=1;i<=60;i++) {
      const quiet=stepKind({...surface,key:address.key,stepCount:i},1,true)==='quiet';
      const line=signs.step(surface,quiet);
      if(!line) continue;
      assert.ok(!quiet && i-previous>=8 && i-previous<=15);
      previous=i;
      seen.push(line);
      assert.equal(signs.investigate(surface,false).first,false);
    }
    assert.equal(new Set(seen.slice(0,3)).size,3);
    assert.equal(seen[0],seen[3]);
    const hints=[1,2,3,4,5,6].map(v=>encounter(address,v).arrival());
    assert.equal(hints.filter(Boolean).length,2);
    assert.ok(hints.includes(story.returning));
  }
});

test('a sighting lasts across steps and waits through unsuitable interiors',()=>{
  const address=addresses.find(a=>peculiarity(a)?.id==='late_reflection');
  const signs=encounter(address,1);
  for(let i=0;i<15;i++) signs.step(surface,false);
  assert.equal(signs.investigate(floor('great_cypress',2),true),null);
  assert.match(signs.investigate(floor('great_cypress',1),false).detail,/pool/);
  const sun=addresses.find(a=>peculiarity(a)?.id==='second_sun');
  const other=encounter(sun,1);
  for(let i=0;i<50;i++) assert.equal(other.step(floor('warrens',1),false),null);
  assert.equal(other.investigate(floor('warrens',1),true),null);
});
