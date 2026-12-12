import test from 'node:test';
import assert from 'node:assert/strict';
import { offerImage } from '../src/lib/offer-image.ts';
test('supports HTTPS URLs and fixed Office promotion image paths',()=>{
 assert.equal(offerImage('uploads/promotion/abc_123.jpg'),'https://office.laemchabanginterautotire.com/uploads/promotion/abc_123.jpg');
 assert.equal(offerImage('https://example.com/image.png'),'https://example.com/image.png');
});
test('rejects arbitrary paths, insecure and credentialed URLs',()=>{
 for (const path of ['../uploads/promotion/a.jpg','uploads/promotion/../../secret.png','http://example.com/a.jpg','https://user:pass@example.com/a.jpg','javascript:alert(1)','']) assert.equal(offerImage(path),null);
});
