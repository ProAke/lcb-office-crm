import {test} from 'node:test';
import assert from 'node:assert/strict';
import {listLegacyMembers} from '../src/lib/legacy-members.ts';

test('member query is read-only, paginated, and parameters escape wildcards', async () => {
  let seen;
  const result = await listLegacyMembers(async (sql, params) => { seen = {sql, params}; return Array.from({length:51}, (_,i) => ({id:i})); }, "x%_!'", 2);
  assert.match(seen.sql, /^SELECT /); assert.match(seen.sql, /FROM `tb_member`/);
  assert.doesNotMatch(seen.sql, /x%/); assert.equal(seen.params[0], "%x!%!_!!'\u0001%");
  assert.deepEqual(seen.params.slice(-2), [51,50]); assert.equal(result.members.length, 50); assert.equal(result.hasNext, true);
});
test('errors propagate without fallback; invalid page becomes first page', async () => {
  let params; await listLegacyMembers(async (_sql,p) => {params=p; return [];}, '', -1);
  assert.deepEqual(params, [51,0]);
  await assert.rejects(listLegacyMembers(async () => { throw new Error('offline'); }, '', 1));
});
