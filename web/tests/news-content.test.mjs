import test from 'node:test';
import assert from 'node:assert/strict';
import {encodeNewsHtml,newsPublicHtml,newsEditorContent,NEWS_HTML_MARKER} from '../src/lib/news-content.ts';
test('legacy text stays literal, including HTML-like text and newlines',()=>{
 assert.equal(newsPublicHtml('ข่าว <b>เดิม</b>\nบรรทัด 2 & ต่อ'),'<p>ข่าว &lt;b&gt;เดิม&lt;/b&gt;<br>บรรทัด 2 &amp; ต่อ</p>');
 assert.equal(newsEditorContent(''),'<p></p>');
});
test('new formatted content is sanitized on save and again on render',()=>{
 const stored=encodeNewsHtml('<p><strong>ข่าว</strong><script>alert(1)</script><a href="javascript:alert(1)">link</a></p>');
 assert.ok(stored.startsWith(NEWS_HTML_MARKER));
 assert.match(newsPublicHtml(stored),/<strong>ข่าว<\/strong>/);
 assert.doesNotMatch(stored,/script|javascript|alert/);
 assert.doesNotMatch(newsPublicHtml(NEWS_HTML_MARKER+'<img src=x onerror=alert(1)><script>x</script>'),/onerror|script|alert/);
});
test('reject empty, script-only, excessive input and TEXT overflow',()=>{
 for(const input of ['', '<p>&nbsp;</p>', '<script>bad()</script>', 'a'.repeat(30001), '😀'.repeat(17000)]) assert.equal(encodeNewsHtml(input),null);
 assert.ok(encodeNewsHtml('<p><img src="https://example.com/a.png" alt="photo"></p>'));
});
