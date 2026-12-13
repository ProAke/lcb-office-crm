import test from 'node:test';
import assert from 'node:assert/strict';
import {canDeleteNews} from '../src/lib/news-delete.ts';
test('delete requires a non-bootstrap admin and a safe positive integer',()=>{
 const admin={role:'admin'};
 assert.equal(canDeleteNews(admin,'123'),123);
 for (const user of [null,{role:'staff'},{role:'viewer'},{role:'admin',bootstrap:true}]) assert.equal(canDeleteNews(user,'123'),null);
 for (const id of ['', '0', '-1', '1.5', '1e2', '01', '1 OR 1=1', '9007199254740992', null]) assert.equal(canDeleteNews(admin,id),null);
});
