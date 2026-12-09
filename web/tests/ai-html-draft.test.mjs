import test from 'node:test';
import assert from 'node:assert/strict';
import { generateHtmlDraft } from '../src/lib/ai/html-draft.ts';

test('sends instructions to provider and returns HTML draft', async () => {
 let request;
 const html = await generateHtmlDraft('ข่าวร้าน', 'secret', 'model-test', async (url, options) => {
   request = {url, options}; return new Response(JSON.stringify({choices:[{message:{content:'```html\n<p>ข่าวร้าน</p>\n```'}}]}), {status:200});
 });
 assert.equal(html, '<p>ข่าวร้าน</p>');
 assert.equal(request.url, 'https://api.openai.com/v1/chat/completions');
 assert.equal(JSON.parse(request.options.body).messages[1].content, 'ข่าวร้าน');
});
test('rejects provider errors and invalid response', async () => {
 await assert.rejects(generateHtmlDraft('x','key','model',async () => new Response('',{status:401})));
 await assert.rejects(generateHtmlDraft('x','key','model',async () => new Response('{}',{status:200})));
});
