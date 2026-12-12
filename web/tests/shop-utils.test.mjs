import test from 'node:test';
import assert from 'node:assert/strict';
import {shopPage,productImage} from '../src/lib/shop-utils.ts';
test('validates public pagination',()=>{assert.equal(shopPage('2'),2); for (const x of ['0','-1','10001','1.5',undefined]) assert.equal(shopPage(x),1);});
test('accepts only Office product paths or credential-free HTTPS',()=>{assert.equal(productImage('uploads/product/abc_23.jpg'),'https://office.laemchabanginterautotire.com/uploads/product/abc_23.jpg'); assert.equal(productImage('https://example.org/a.jpg'),'https://example.org/a.jpg'); for(const x of ['../secret','uploads/product/../../a.jpg','http://example.org/a.jpg','https://user:pass@example.org/a.jpg']) assert.equal(productImage(x),null);});
