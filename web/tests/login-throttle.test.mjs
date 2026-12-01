import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allowLoginAttempt } from '../src/lib/login-throttle.ts';
test('limits attempts in one process and resets after a minute', () => {
  delete globalThis.__lcbLoginBudget;
  for (let i=0;i<30;i++) assert.equal(allowLoginAttempt(100000), true);
  assert.equal(allowLoginAttempt(100001), false);
  assert.equal(allowLoginAttempt(160000), true);
});
