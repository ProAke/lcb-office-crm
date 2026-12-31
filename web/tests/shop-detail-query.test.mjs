import test from 'node:test';
import assert from 'node:assert/strict';
import { parseShopProductId, shopProductDetailQuery, shopRelatedProductsQuery } from '../src/lib/shop-detail-query.ts';

test('parses only positive safe integer product ids', () => {
  assert.equal(parseShopProductId('3988'), 3988);
  for (const invalid of [undefined, null, '', '0', '-1', '1.4', '1e3', '1/2', '9'.repeat(13)]) assert.equal(parseShopProductId(invalid), null);
});

test('public detail query scopes products to active status with bound id', () => {
  assert.deepEqual(shopProductDetailQuery(3988), {
    sql: 'SELECT id,name,brand,category,price,image FROM tb_products WHERE status = ? AND id = ? LIMIT 1',
    params: ['active', 3988],
  });
});

test('related products use category first, then brand, never select the current item', () => {
  const category = shopRelatedProductsQuery({ id: 8, brand: 'Bridgestone', category: 'Tire' });
  assert.deepEqual(category?.params, ['active', 8, 'Tire']);
  assert.match(category?.sql ?? '', /category = \?/);
  assert.doesNotMatch(category?.sql ?? '', /brand = \?/);

  const brand = shopRelatedProductsQuery({ id: 8, brand: 'Bridgestone', category: '' });
  assert.deepEqual(brand?.params, ['active', 8, 'Bridgestone']);
  assert.match(brand?.sql ?? '', /id <> \?/);
  assert.equal(shopRelatedProductsQuery({ id: 8, brand: '', category: '' }), null);
});
