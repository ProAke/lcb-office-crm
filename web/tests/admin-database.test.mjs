import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { configureAdminDatabase, databaseIssues, localDatabaseUrl } from '../src/lib/admin-database.ts';
const input = {user:'reader', password:'p@ss%word', database:'legacy'};
const counts = {members:2, bookings:1, activePromotions:3};
test('local-only URL encodes credentials and rejects invalid fields', () => {
  const url = new URL(localDatabaseUrl(input));
  assert.equal(url.hostname, 'localhost'); assert.equal(decodeURIComponent(url.password), input.password);
  assert.equal(localDatabaseUrl({...input, database:'a/b'}), null);
  assert.equal(localDatabaseUrl({...input, user:'user@host'}), null);
});
test('test does not save, save probes again and never overwrites', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'db-config-test-'));
  try {
    let calls = 0; const probe = async () => {calls++; return counts;};
    let result = await configureAdminDatabase(input, false, {directory:dir, envUrl:'', probe, probeConnection: async () => {}});
    assert.equal(result.ok, true); assert.equal(fs.existsSync(path.join(dir,'database.json')), false);
    result = await configureAdminDatabase(input, true, {directory:dir, envUrl:'', probe, probeConnection: async () => {}});
    assert.equal(result.saved, true); assert.equal(calls, 2);
    assert.equal(fs.statSync(path.join(dir,'database.json')).mode & 0o777, 0o600);
    result = await configureAdminDatabase(input, true, {directory:dir, envUrl:'', probe, probeConnection: async () => {}});
    assert.equal(result.ok, false); assert.equal(calls, 2);
  } finally {fs.rmSync(dir, {recursive:true, force:true});}
});
test('failure and existing environment never save or expose raw errors', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'db-config-test-'));
  try {
    let result = await configureAdminDatabase(input, true, {directory:dir, envUrl:'', probeConnection:async () => {throw Object.assign(new Error('secret'),{code:'ER_ACCESS_DENIED_ERROR'});}});
    assert.equal(result.ok, false); assert.match(result.issues.join(' '), /รหัสผ่าน/); assert.doesNotMatch(JSON.stringify(result), /secret/);
    assert.equal(fs.existsSync(path.join(dir,'database.json')), false);
    result = await configureAdminDatabase(input, true, {directory:dir, envUrl:'mysql://configured', probe:async () => {throw new Error('must not probe');}});
    assert.equal(result.ok, false); assert.match(result.issues[0], /DATABASE_URL/);
    assert.match(databaseIssues({code:'ER_NO_SUCH_TABLE'})[0], /schema/);
  } finally {fs.rmSync(dir, {recursive:true, force:true});}
});

test('connection succeeds even when legacy counts query cannot run', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'db-config-test-'));
  try {
    const result = await configureAdminDatabase(input, true, {directory:dir, envUrl:'', probeConnection:async () => {}, probe:async () => {throw Object.assign(new Error('secret'), {code:'ER_NO_SUCH_TABLE'});}});
    assert.equal(result.saved, true); assert.equal(result.counts, undefined); assert.match(result.issues.join(' '), /schema/); assert.doesNotMatch(JSON.stringify(result), /secret/);
  } finally {fs.rmSync(dir, {recursive:true, force:true});}
});
