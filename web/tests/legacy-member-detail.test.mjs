import {test} from 'node:test';
import assert from 'node:assert/strict';
import {memberDetail} from '../src/lib/legacy-member-detail.ts';
test('parameterized read-only member, car and scoped bookings', async () => {
  const calls=[]; const result=await memberDetail(async (sql, params) => {calls.push({sql,params}); return sql.includes('tb_member') ? [{id:4,line_user_id:'line-1'}] : [];}, 4);
  assert.equal(result.member.id,4); assert.equal(calls.length,3);
  for (const call of calls) { assert.match(call.sql,/^SELECT /); assert.match(call.sql,/LIMIT/); }
  assert.deepEqual(calls[1].params,[4]); assert.deepEqual(calls[2].params,['line-1']);
});
test('missing LINE never searches blank ids; ancillary errors do not hide member', async () => {
  let calls=0; const result=await memberDetail(async sql => {calls++; if(sql.includes('tb_member')) return [{id:1,line_user_id:''}]; throw Error('failure');},1);
  assert.equal(calls,2); assert.equal(result.cars,null); assert.equal(result.bookings,null); assert.equal(result.bookingError,false);
});
test('not found and invalid id', async () => {
  assert.equal(await memberDetail(async () => [],1),null);
  await assert.rejects(memberDetail(async () => [], -1));
});
