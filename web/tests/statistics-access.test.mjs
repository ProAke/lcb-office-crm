import test from 'node:test';
import assert from 'node:assert/strict';
import {canViewStatistics} from '../src/lib/statistics-access.ts';
test('statistics require a non-bootstrap admin',()=>{
 assert.equal(canViewStatistics({role:'admin'}),true);
 for(const user of [null,{role:'viewer'},{role:'staff'},{role:'admin',bootstrap:true},{}]) assert.equal(canViewStatistics(user),false);
});
