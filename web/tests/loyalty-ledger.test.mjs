import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { recordLoyaltyPoints, validateLoyaltyCommand, loyaltyIdempotencyKey } from '../src/lib/loyalty-ledger.ts';

class FakeConnection {
  balance = 50;
  events = new Set();
  async execute(sql, params) {
    if (sql.includes('FROM `tb_member`')) return [[{ id: params[0] }]];
    if (sql.includes('SUM(`points_delta`)')) return [[{ balance: this.balance }]];
    if (sql.startsWith('INSERT INTO')) {
      const key = params.at(-1);
      if (this.events.has(key)) { const error = new Error('duplicate'); error.code = 'ER_DUP_ENTRY'; throw error; }
      this.events.add(key);
      this.balance += Number(params[4]);
      return [{ affectedRows: 1 }];
    }
    throw new Error(`Unexpected query: ${sql}`);
  }
}
const command = overrides => ({ memberId: 12, type: 'earn', source: 'service', reference: 'WO-2026-55', points: 100, note: 'paid invoice', actorId: 3, ...overrides });

test('validates safe ids, integral bounded points, supported sources, and required reference', () => {
  assert.equal(validateLoyaltyCommand(command()), null);
  for (const invalid of [
    command({ memberId: 0 }), command({ actorId: -1 }), command({ points: 0 }), command({ points: 1.5 }),
    command({ points: 1_000_000_001 }), command({ source: 'unknown' }), command({ reference: ' ' }),
    command({ note: 'x'.repeat(501) }), command({ type: 'adjust' }),
  ]) assert.equal(validateLoyaltyCommand(invalid), 'invalid');
});

test('uses a stable but scoped idempotency digest', () => {
  assert.equal(loyaltyIdempotencyKey(12, 'service', 'WO-55', 'earn'), loyaltyIdempotencyKey(12, 'service', 'WO-55', 'earn'));
  assert.notEqual(loyaltyIdempotencyKey(12, 'service', 'WO-55', 'earn'), loyaltyIdempotencyKey(12, 'online_order', 'WO-55', 'earn'));
});

test('records earn and redemption against a lockable legacy member with ledger balance', async () => {
  const db = new FakeConnection();
  const earn = await recordLoyaltyPoints(db, command());
  assert.deepEqual(earn, { ok: true, balance: 150 });
  const redeem = await recordLoyaltyPoints(db, command({ type: 'redeem', source: 'other', reference: 'REWARD-9', points: 30 }));
  assert.deepEqual(redeem, { ok: true, balance: 120 });
});

test('prevents duplicate references and never permits a negative balance', async () => {
  const db = new FakeConnection();
  assert.deepEqual(await recordLoyaltyPoints(db, command()), { ok: true, balance: 150 });
  assert.deepEqual(await recordLoyaltyPoints(db, command()), { ok: false, error: 'duplicate' });
  assert.deepEqual(await recordLoyaltyPoints(db, command({ type: 'redeem', reference: 'too-many', points: 151 })), { ok: false, error: 'insufficient' });
  assert.equal(db.balance, 150);
});

test('office new-member creation routes the existing 100-point welcome credit into ledger only after migration', () => {
  const action = readFileSync(resolve(import.meta.dirname, '../src/app/(app)/customers/office-actions.ts'), 'utf8');
  assert.match(action, /information_schema\.tables/);
  assert.match(action, /ledgerInstalled \? 0 : 100/);
  assert.match(action, /member-registration:/);
  assert.match(action, /await connection\.commit\(\)/);
});
