import test from 'node:test';
import assert from 'node:assert/strict';
import {loadTeamWithAutoSetup, TEAM_PROFILE_CREATE} from '../src/lib/team-auto-setup.ts';
const missing = () => Object.assign(new Error('missing'), {code:'ER_NO_SUCH_TABLE'});
test('existing table is read without DDL', async () => {
 let created = false;
 const result = await loadTeamWithAutoSetup(async () => [{id:1}], async () => {created=true;});
 assert.deepEqual(result, {ok:true, rows:[{id:1}]}); assert.equal(created,false);
});
test('missing table creates only the fixed additive schema then rereads', async () => {
 let reads=0, sql='';
 const result=await loadTeamWithAutoSetup(async () => {if (++reads===1) throw missing(); return [{id:2}];}, async s => {sql=s;});
 assert.deepEqual(result,{ok:true,rows:[{id:2}]}); assert.equal(sql,TEAM_PROFILE_CREATE); assert.match(sql,/CREATE TABLE IF NOT EXISTS `crm_team_profiles`/); assert.doesNotMatch(sql,/\b(DROP|ALTER|DELETE)\b/i); assert.equal(reads,2);
});
test('other failures never trigger DDL', async () => {
 let created=false;
 const result=await loadTeamWithAutoSetup(async () => {throw Object.assign(new Error('connection'),{code:'ECONNREFUSED'});}, async () => {created=true;});
 assert.deepEqual(result,{ok:false,reason:'unavailable'}); assert.equal(created,false);
});
test('reports denied create and fails closed on schema/reread errors', async () => {
 assert.deepEqual(await loadTeamWithAutoSetup(async () => {throw missing();}, async () => {throw Object.assign(new Error('denied'),{code:'ER_TABLEACCESS_DENIED_ERROR'});}),{ok:false,reason:'create_denied'});
 assert.deepEqual(await loadTeamWithAutoSetup(async () => {throw missing();}, async () => {}),{ok:false,reason:'unavailable'});
});
