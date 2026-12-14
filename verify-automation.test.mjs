import {test} from 'node:test';
import assert from 'node:assert/strict';
import {QSEEngine} from './assets/automation/demo-engine.js';
const {fresh,reduce}=QSEEngine;
test('all scenarios run exactly four steps and restart cleanly',()=>{for(const id of ['orders','booking','crm','assistant','office']){let s=reduce(fresh(id),'run');for(let n=1;n<=4;n++){s=reduce(s,'tick');assert.equal(s.step,n);}assert.equal(s.phase,'done');assert.deepEqual(reduce(s,'tick'),s);assert.deepEqual(reduce(s,'run'),{id,phase:'running',step:0});}});
test('pause prevents progress and resume continues',()=>{let s=reduce(reduce(fresh(),'run'),'tick');s=reduce(s,'pause');assert.deepEqual(reduce(s,'tick'),s);s=reduce(reduce(s,'resume'),'tick');assert.equal(s.step,2);});
test('reset and switch discard stale state',()=>{let s=reduce(reduce(fresh(),'run'),'tick');assert.deepEqual(reduce(s,'reset'),fresh());assert.deepEqual(reduce(s,'select','crm'),fresh('crm'));assert.deepEqual(reduce(s,'select','unknown'),fresh());});
test('idle and invalid transitions are harmless',()=>{const s=fresh();for(const a of ['tick','pause','resume','invalid'])assert.deepEqual(reduce(s,a),s);});
