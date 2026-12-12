import test from 'node:test';
import assert from 'node:assert/strict';
import {googleReviews} from '../src/lib/google-reviews.ts';
test('returns null when configuration is missing', async ()=>{
 const key=process.env.GOOGLE_PLACES_API_KEY, place=process.env.GOOGLE_PLACE_ID;
 delete process.env.GOOGLE_PLACES_API_KEY; delete process.env.GOOGLE_PLACE_ID;
 try {assert.equal(await googleReviews(), null);} finally {if(key) process.env.GOOGLE_PLACES_API_KEY=key; if(place) process.env.GOOGLE_PLACE_ID=place;}
});
test('limits and sorts the Google-selected reviews and never exposes the key', async ()=>{
 process.env.GOOGLE_PLACES_API_KEY='test-key'; process.env.GOOGLE_PLACE_ID='test-place'; const old=globalThis.fetch;
 globalThis.fetch=async (url, options)=>{assert.match(url,/test-place/); assert.equal(options.headers['X-Goog-Api-Key'],'test-key'); return {ok:true,json:async()=>({reviews:[{authorAttribution:{displayName:'A'},publishTime:'2023-01-01T00:00:00Z'},{authorAttribution:{displayName:'B'},publishTime:'2024-01-01T00:00:00Z'}]})};};
 try {const result=await googleReviews(); assert.deepEqual(result.reviews.map(r=>r.author),['B','A']); assert.ok(!JSON.stringify(result).includes('test-key'));} finally {globalThis.fetch=old; delete process.env.GOOGLE_PLACES_API_KEY; delete process.env.GOOGLE_PLACE_ID;}
});
