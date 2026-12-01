import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { hash } from '@node-rs/argon2';
import { verifyLegacyPassword, authenticateLegacy, LEGACY_ACCOUNT_QUERY } from '../src/lib/legacy-auth.ts';

test('verifies legacy MD5, PHP bcrypt and Argon2 hashes; rejects invalid values', async () => {
  const pass = 'test-legacy-pass';
  const hashes = [createHash('md5').update(pass).digest('hex'), (await bcrypt.hash(pass, 4)).replace('$2b$', '$2y$'), await hash(pass)];
  for (const value of hashes) {
    assert.equal(await verifyLegacyPassword(pass, value), true);
    assert.equal(await verifyLegacyPassword('wrong', value), false);
  }
  for (const value of ['', '$argon2id$bad', '$2b$99$bad', 'not-a-hash']) assert.equal(await verifyLegacyPassword(pass, value), false);
  assert.equal(await verifyLegacyPassword('x'.repeat(73), hashes[0]), false);
});
test('parameterized lookup accepts only one active admin and never returns hash', async () => {
  const pass = 'test-password';
  const row = {ID: 3, USERNAME:'example', PASSWORD:createHash('md5').update(pass).digest('hex'), FULLNAME:'Example', STATUS:1, LEVEL:'admin'};
  let args;
  const user = await authenticateLegacy('example', pass, async (...values) => { args = values; return [row]; });
  assert.equal(args[0], LEGACY_ACCOUNT_QUERY); assert.deepEqual(args[1], ['example']);
  assert.equal(user.id, 3); assert.equal(user.role, 'admin'); assert.match(user.legacyFingerprint, /^[a-f0-9]{64}$/); assert.doesNotMatch(JSON.stringify(user), new RegExp(row.PASSWORD));
  for (const rows of [[], [row, row], [{...row, STATUS:0}], [{...row, LEVEL:'user'}], [{...row, LEVEL:null}]]) {
    assert.equal(await authenticateLegacy('example', pass, async () => rows), null);
  }
  assert.equal(await authenticateLegacy('example', 'bad', async () => [row]), null);
  assert.equal(await authenticateLegacy('', pass, async () => { throw new Error('must not call'); }), null);
});

test('session fingerprint changes when password or access changes', async () => {
  const {legacyFingerprint} = await import('../src/lib/legacy-auth.ts');
  const row = {ID:1, USERNAME:'example', PASSWORD:'hash', FULLNAME:'Name', STATUS:1, LEVEL:'admin'};
  const token = legacyFingerprint(row, 'test-secret');
  assert.notEqual(legacyFingerprint({...row, PASSWORD:'new'}, 'test-secret'), token);
  assert.notEqual(legacyFingerprint({...row, STATUS:0}, 'test-secret'), token);
  assert.notEqual(legacyFingerprint({...row, LEVEL:'user'}, 'test-secret'), token);
});
