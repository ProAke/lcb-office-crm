import test from 'node:test';
import assert from 'node:assert/strict';
import {shopQuery,CATEGORY_QUERY} from '../src/lib/shop-query.ts';
test('catalog queries remain active scoped and escape search wildcards',()=>{const q=shopQuery('Tires',"x%_!",2); assert.match(q.sql,/`status` = \?/);assert.doesNotMatch(q.sql,/Tires|x%/);assert.deepEqual(q.params,['active','Tires','%x!%!_!!%','%x!%!_!!%','%x!%!_!!%',25,24]);assert.match(CATEGORY_QUERY,/status = \?/);});
