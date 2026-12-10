import {test} from 'node:test';
import assert from 'node:assert/strict';
import { listOfficeProducts, listOfficePromotions, safePage } from '../src/lib/legacy-catalog.ts';
test('product filters are parameterized and use real master lists', async () => {
 const calls=[]; const res=await listOfficeProducts(async (sql,params) => {calls.push({sql,params}); return sql.includes('tb_products') ? Array.from({length:51},(_,id)=>({id})) : [{id:1,name:'A'}];}, "x' OR 1=1", 'ยาง', 2);
 assert.equal(res.products.length,50); assert.equal(res.hasNext,true); assert.deepEqual(calls[0].params,["x' OR 1=1",'ยาง',51,50]); assert.doesNotMatch(calls[0].sql,/OR 1=1/); assert.equal(res.categories[0].name,'A');
});
test('promotion paging is read-only and bounds inputs', async () => {
 assert.equal(safePage('999999999'),1); assert.equal(safePage('2x'),1);
 let call; const result = await listOfficePromotions(async (sql,params) => {call={sql,params}; return [];}, -1);
 assert.deepEqual(call.params,[51,0]); assert.match(call.sql,/^SELECT /); assert.equal(result.hasNext,false);
});
