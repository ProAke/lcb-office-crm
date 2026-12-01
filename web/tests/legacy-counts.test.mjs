import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readCounts, countQuery } from '../scripts/check-legacy-counts.mjs';

test('reads only aggregate counts from the expected legacy tables', async () => {
  let sql;
  const result = await readCounts({execute: async query => { sql = query; return [[{members: 2, bookings: 1, active_promotions: 3, secret:'not returned'}]]; }});
  assert.equal(sql, countQuery);
  assert.match(sql, /^SELECT/);
  assert.deepEqual(result, {members:2, bookings:1, active_promotions:3});
});
test('rejects missing and non-numeric results', async () => {
  for (const rows of [[], [{members: -1, bookings: 1, active_promotions: 3}], [{members: 'bad', bookings: 1, active_promotions: 3}], [{members: null, bookings: 1, active_promotions: 3}]]) {
    await assert.rejects(readCounts({execute: async () => [rows]}));
  }
});
