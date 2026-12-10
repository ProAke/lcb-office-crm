import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cleanPromotionHtml, validExternalUrl} from '../src/lib/promotion-content.ts';
test('HTML removes scripts and unsafe URLs while allowing links', () => {
 const value=cleanPromotionHtml('<h2>โปร</h2><script>alert(1)</script><a href="javascript:alert(1)" onclick="x()">x</a><a href="https://youtube.com/watch?v=1">ดู</a><img src="https://example.com/x.png" onerror="x()">');
 assert.doesNotMatch(value,/script|javascript:|onclick|onerror/); assert.match(value,/youtube\.com/); assert.match(value,/<h2>โปร/);
});
test('external URLs require HTTPS and no credentials',()=>{assert.equal(validExternalUrl(''),true);assert.equal(validExternalUrl('https://youtube.com/'),true);assert.equal(validExternalUrl('javascript:alert(1)'),false);assert.equal(validExternalUrl('https://a:b@example.com/'),false);});
