import test from 'node:test';
import assert from 'node:assert/strict';
import {publicNavigation} from '../src/lib/public-navigation.ts';
test('uses confirmed fan page and validates optional contact link',()=>{
 assert.deepEqual(publicNavigation({}),{review:'https://search.google.com/local/writereview?placeid=ChIJMXEB2gi5AjERV3I1v1oay7s',facebook:'https://m.facebook.com/Laemchabanginterautotire',contact:null});
 assert.equal(publicNavigation({PUBLIC_CONTACT_URL:'https://lin.ee/example'}).contact,'https://lin.ee/example');
 for (const bad of ['javascript:alert(1)','http://example.com/','https://user:pass@example.com',' https://example.com']) assert.equal(publicNavigation({PUBLIC_CONTACT_URL:bad}).contact,null);
});

test('review uses the user supplied Google review link',()=>{
 assert.equal(publicNavigation({}).review,'https://search.google.com/local/writereview?placeid=ChIJMXEB2gi5AjERV3I1v1oay7s');
});
