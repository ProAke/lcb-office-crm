import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../src');
const actions = readFileSync(resolve(root, 'app/(app)/loyalty/reward-actions.ts'), 'utf8');
const loyalty = readFileSync(resolve(root, 'app/(app)/loyalty/page.tsx'), 'utf8');
const shopOrders = readFileSync(resolve(root, 'app/(app)/shop-orders/page.tsx'), 'utf8');

test('reward catalog writes are admin-only and constrained to approved point range', () => {
  assert.equal((actions.match(/if \(!adminAllowed\(session\)\) return;/g) ?? []).length, 2);
  assert.match(actions, /pointsCost < 100 \|\| pointsCost > 2500/);
  assert.match(actions, /INSERT INTO crm_loyalty_rewards/);
  assert.match(actions, /UPDATE crm_loyalty_rewards SET active=\?/);
  assert.doesNotMatch(actions, /DELETE FROM crm_loyalty_rewards/);
});

test('admin member page diagnoses reward tables and provides catalog management without running DDL', () => {
  assert.match(loyalty, /ER_NO_SUCH_TABLE/);
  assert.match(loyalty, /createRewardAction/);
  assert.match(loyalty, /setRewardActiveAction/);
  assert.match(loyalty, /LOYALTY_REDEMPTIONS_ENABLED/);
  assert.doesNotMatch(loyalty, /CREATE TABLE/i);
});

test('admin shop-order page separates missing schema, DB failure, and feature flag', () => {
  assert.match(shopOrders, /ER_NO_SUCH_TABLE/);
  assert.match(shopOrders, /SHOP_ORDERS_ENABLED/);
  assert.match(shopOrders, /อ่านไม่ได้ — ตรวจ DB\/สิทธิ์และ server logs/);
});
