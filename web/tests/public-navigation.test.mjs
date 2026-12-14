import test from 'node:test';
import assert from 'node:assert/strict';
import {publicNavigation} from '../src/lib/public-navigation.ts';
test('public destinations require HTTPS and Facebook host is constrained',()=>{
 assert.deepEqual(publicNavigation({}),{review:'https://search.google.com/local/writereview?placeid=ChIJMXEB2gi5AjERV3I1v1oay7s',facebook:null,contact:null});
 for (const bad of ['javascript:alert(1)','http://facebook.com/page','https://facebook.com.evil.example/','https://facebook.com@evil.example/',' https://facebook.com/page']) assert.equal(publicNavigation({PUBLIC_FACEBOOK_PAGE_URL:bad}).facebook,null);
 assert.equal(publicNavigation({PUBLIC_FACEBOOK_PAGE_URL:'https://www.facebook.com/example'}).facebook,'https://www.facebook.com/example');
 assert.equal(publicNavigation({PUBLIC_CONTACT_URL:'https://lin.ee/example'}).contact,'https://lin.ee/example');
 assert.equal(publicNavigation({PUBLIC_CONTACT_URL:'https://user:pass@example.com'}).contact,null);
});

test('review uses the user supplied Google review link',()=>{
 assert.equal(publicNavigation({}).review,'https://search.google.com/local/writereview?placeid=ChIJMXEB2gi5AjERV3I1v1oay7s');
});
