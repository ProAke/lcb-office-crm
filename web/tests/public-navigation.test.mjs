import test from 'node:test';
import assert from 'node:assert/strict';
import {publicNavigation} from '../src/lib/public-navigation.ts';
test('public destinations require HTTPS and Facebook host is constrained',()=>{
 assert.deepEqual(publicNavigation({}),{review:null,facebook:null,contact:null});
 for (const bad of ['javascript:alert(1)','http://facebook.com/page','https://facebook.com.evil.example/','https://facebook.com@evil.example/',' https://facebook.com/page']) assert.equal(publicNavigation({PUBLIC_FACEBOOK_PAGE_URL:bad}).facebook,null);
 assert.equal(publicNavigation({PUBLIC_FACEBOOK_PAGE_URL:'https://www.facebook.com/example'}).facebook,'https://www.facebook.com/example');
 assert.equal(publicNavigation({PUBLIC_CONTACT_URL:'https://lin.ee/example'}).contact,'https://lin.ee/example');
 assert.equal(publicNavigation({PUBLIC_CONTACT_URL:'https://user:pass@example.com'}).contact,null);
});

test('review points to Google review form for the configured place only',()=>{
 assert.equal(publicNavigation({GOOGLE_PLACE_ID:'ChIJ_123-abc'}).review,'https://search.google.com/local/writereview?placeid=ChIJ_123-abc');
 for(const id of ['', 'bad&placeid=other', ' abc', 'x'.repeat(201)]) assert.equal(publicNavigation({GOOGLE_PLACE_ID:id}).review,null);
});
