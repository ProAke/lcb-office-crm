import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { moneyToCents, validateCheckoutInput, sameQuotedPrices, calculateOrderSubtotal, SHOP_ORDER_TRANSITIONS } from '../src/lib/shop-orders.ts';

const checkout = overrides => ({
  idempotencyKey: '4e8fb8b4-8d8b-4eb1-aabf-69d990812efe',
  customerName: 'สมชาย ใจดี', phone: '081-234-5678', fulfillment: 'pickup', address: '', note: '', consent: true, company: '',
  items: [{ id: 5, quantity: 2, quotedUnitPrice: 1299.5 }], ...overrides,
});

test('converts baht values into safe integer satang', () => {
  assert.equal(moneyToCents('1299.50'), 129950);
  assert.equal(moneyToCents(0), 0);
  for (const value of [-1, 'bad', Infinity, 100_000_000]) assert.equal(moneyToCents(value), null);
});

test('validates checkout fields, consent, delivery address, and cart boundaries', () => {
  const ok = validateCheckoutInput(checkout({}));
  assert.equal(ok.ok, true);
  if (ok.ok) assert.equal(ok.value.phone, '0812345678');
  for (const invalid of [
    checkout({ consent: false }), checkout({ customerName: '' }), checkout({ phone: '123' }),
    checkout({ fulfillment: 'delivery', address: '' }), checkout({ items: [] }),
    checkout({ items: [{ id: 5, quantity: 51, quotedUnitPrice: 1 }] }),
    checkout({ items: [{ id: 5, quantity: 1, quotedUnitPrice: 1 }, { id: 5, quantity: 1, quotedUnitPrice: 1 }] }),
    checkout({ company: 'bot' }), checkout({ idempotencyKey: 'not-a-uuid' }),
  ]) assert.equal(validateCheckoutInput(invalid).ok, false);
});

test('price snapshot comparison requires the same products and exact satang', () => {
  const cart = [{ id: 1, quantity: 2, quotedUnitPrice: 10.25 }, { id: 2, quantity: 1, quotedUnitPrice: 20 }];
  assert.equal(sameQuotedPrices(cart, [{ id: 2, price: '20.00' }, { id: 1, price: '10.25' }]), true);
  assert.equal(sameQuotedPrices(cart, [{ id: 1, price: '10.26' }, { id: 2, price: '20.00' }]), false);
  assert.equal(sameQuotedPrices(cart, [{ id: 1, price: '10.25' }]), false);
  assert.equal(calculateOrderSubtotal(cart), 40.5);
});

test('order status transitions are terminal after cancellation or fulfilment', () => {
  assert.deepEqual(SHOP_ORDER_TRANSITIONS.pending, ['confirmed', 'cancelled']);
  assert.deepEqual(SHOP_ORDER_TRANSITIONS.confirmed, ['fulfilled', 'cancelled']);
  assert.deepEqual(SHOP_ORDER_TRANSITIONS.cancelled, []);
  assert.deepEqual(SHOP_ORDER_TRANSITIONS.fulfilled, []);
});

test('checkout re-reads active DB prices under lock and order writes remain separate from payment/stock', () => {
  const route = readFileSync(resolve(import.meta.dirname, '../src/app/api/shop/orders/route.ts'), 'utf8');
  const migration = readFileSync(resolve(import.meta.dirname, '../migrations/004_web_orders.sql'), 'utf8');
  assert.match(route, /WHERE status = \? AND id IN .* FOR UPDATE/);
  assert.match(route, /sameQuotedPrices/);
  assert.match(route, /beginTransaction\(\)/);
  assert.match(route, /idempotencyKey/);
  assert.match(route, /SHOP_ORDERS_ENABLED/);
  assert.match(migration, /order_status.*pending.*confirmed.*cancelled.*fulfilled/);
  assert.match(migration, /shipping_fee.*DECIMAL\(12,2\) NULL/);
  assert.doesNotMatch(route, /UPDATE\s+tb_products\s+SET.*stock/i);
  assert.doesNotMatch(route, /payment_gateway|payment_token|charge\(/i);
});
