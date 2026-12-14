import test from 'node:test';
import assert from 'node:assert/strict';
import {rehearse,settings,manuscript} from '../docs/expedition.js';
import {defaults} from '../addresses.js';

const path=t=>t.rows.filter(r=>r.action.endsWith('forward')||r.action==='Forward')
  .filter(r=>r.kind!=='Discovery').map(r=>[r.frame,r.at]);
test('Routes survive changes in observation frequency and repeat visits',()=>{
  for(const key of Object.values(defaults)) for(const style of ['direct','wandering','curious']) {
    const o={key,style,length:100,route:17,every:0};
    const first=rehearse(o);
    assert.deepEqual(first,rehearse(o));
    assert.equal(path(first).length,100);
    assert.equal(first.counts.looks,0);
    const again=rehearse({...o,visit:2,every:5});
    assert.deepEqual(path(again),path(first));
    assert.equal(again.counts.looks,style==='curious'?60:20);
    assert(!again.rows.some(r=>r.kind==='Discovery'));
  }
});
test('Transcript preserves quiet beats, floor changes and crossings',()=>{
  const t=rehearse({length:12});
  assert.equal(t.counts.interiors,3);
  assert.equal(t.rows[2].kind,'Quiet');
  assert.match(manuscript(t,true),/Quiet.*footsteps.js/);
  assert(!manuscript(t).includes('footsteps.js'));
  assert.equal(rehearse({enter:false,length:50}).counts.interiors,0);
  assert.equal(path(rehearse({visit:6,length:25})).length,25);
  assert.deepEqual(settings({key:'bogus',length:-4,style:'bad',route:0}),settings());
});
