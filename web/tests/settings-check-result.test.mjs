import { test } from 'node:test';
import assert from 'node:assert/strict';
import {checkConfiguredDatabase} from '../src/lib/settings-check-result.ts';

test('configured database statuses reflect the latest probe and do not claim all CRM is live', async () => {
  let calls=0;
  assert.equal((await checkConfiguredDatabase('', async () => {calls++;})).status, 'unconfigured');
  assert.equal(calls,0);
  const success=await checkConfiguredDatabase('mysql://secret', async () => ({members:2,bookings:1,activePromotions:3}));
  assert.equal(success.status,'success'); assert.match(success.message,/สมาชิก 2/); assert.match(success.message,/ไม่ยืนยัน/);
  const fail=await checkConfiguredDatabase('mysql://secret', async () => {throw Object.assign(new Error('mysql://secret'),{code:'ER_ACCESS_DENIED_ERROR'});});
  assert.equal(fail.status,'failed'); assert.match(fail.message,/สิทธิ์/); assert.doesNotMatch(fail.message,/mysql:\/\/secret/);
});
