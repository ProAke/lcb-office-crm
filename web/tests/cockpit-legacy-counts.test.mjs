import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseLegacyCounts, getLegacyCounts, LEGACY_COUNTS_QUERY } from '../src/lib/legacy-counts.ts';
test('legacy aggregate counts validate and match the phpMyAdmin query', () => {
  assert.deepEqual(parseLegacyCounts({members:2,bookings:1,active_promotions:3}), {members:2,bookings:1,activePromotions:3});
  assert.deepEqual(parseLegacyCounts({members:'2',bookings:'1',active_promotions:'3'}), {members:2,bookings:1,activePromotions:3});
  assert.match(LEGACY_COUNTS_QUERY, /^SELECT/);
  for (const value of [null, {}, {members:null,bookings:1,active_promotions:3}, {members:-1,bookings:1,active_promotions:3}]) assert.throws(() => parseLegacyCounts(value));
});
test('missing or inaccessible database does not return fake counts', async () => {
  assert.equal(await getLegacyCounts(undefined), null);
  assert.equal(await getLegacyCounts('mysql://user:secret@127.0.0.1:1/test'), null);
});
