import {test} from 'node:test';
import assert from 'node:assert/strict';
import {requiredConnectionsPass, safeDatabaseDetails} from '../src/lib/connection-overview.ts';
import {probeLineConnection} from '../src/lib/connection-check.ts';
test('only both verified primary connections pass', () => {
  for (const db of ['success','failed','unconfigured']) for (const line of ['success','failed','unconfigured']) assert.equal(requiredConnectionsPass({status:db},{status:line}), db === 'success' && line === 'success');
});
test('connection details exclude secrets and malformed values', () => {
  assert.deepEqual(safeDatabaseDetails('mysql://bob:password@localhost:3306/office'), {host:'localhost:3306',user:'bob',database:'office'});
  assert.equal(safeDatabaseDetails('broken'), null);
  assert.equal(safeDatabaseDetails('https://a:b@host/path'), null);
});
test('LINE result never passes based on configuration alone', async () => {
  assert.equal((await probeLineConnection('', async () => {throw Error()})).status, 'unconfigured');
  assert.equal((await probeLineConnection('secret', async () => new Response('', {status:401}))).status, 'failed');
  assert.equal((await probeLineConnection('secret', async () => new Response('', {status:200}))).status, 'success');
  assert.equal((await probeLineConnection('secret', async () => {throw Error('secret')})).status, 'failed');
});
