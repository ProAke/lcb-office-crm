import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, statSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

const original = process.cwd();
const temp = mkdtempSync(join(tmpdir(), 'lcb-database-test-'));
process.chdir(temp);
const { configureDatabase, databaseUrl } = await import('../src/lib/setup-database.ts');
const privateDir = join(temp, 'data', 'private');
const code = 'test-random-code';
const setup = { state:'pending', codeHash:createHash('sha256').update(code).digest('hex'), codeExpires:Date.now()+60000 };
mkdirSync(privateDir, {recursive:true});
writeFileSync(join(privateDir, 'setup.json'), JSON.stringify(setup));
const input = {code, user:'reader', password:'secret:%40@/#', database:'office'};
const counts = {members:2, bookings:1, active_promotions:3};

test('validates setup code and input before connecting', async () => {
  let called = false; const probe = async () => { called = true; return counts; };
  assert.equal((await configureDatabase({...input, code:'wrong'}, probe)).ok, false);
  assert.equal((await configureDatabase({...input, database:'../../other'}, probe)).ok, false);
  assert.equal(called, false);
});
test('does not save failed probe; saves successful config privately and never overwrites', async () => {
  assert.equal((await configureDatabase(input, async () => {throw new Error('secret');})).ok, false);
  let url;
  const result = await configureDatabase(input, async value => { url = value; return counts; });
  assert.equal(result.ok, true); assert.equal(result.counts, undefined);
  assert.equal(new URL(url).hostname, 'localhost');
  assert.equal(decodeURIComponent(new URL(url).password), input.password);
  assert.equal(databaseUrl(), url);
  assert.equal(statSync(join(privateDir, 'database.json')).mode & 0o777, 0o600);
  assert.doesNotMatch(JSON.stringify(result), /secret/);
  assert.equal((await configureDatabase({...input, password:'new'}, async () => counts)).ok, false);
  assert.equal(JSON.parse(readFileSync(join(privateDir, 'database.json'))).url, url);
});
test('rejects expired or completed setup', async () => {
  writeFileSync(join(privateDir, 'setup.json'), JSON.stringify({...setup, state:'active'}));
  assert.equal((await configureDatabase(input, async () => counts)).ok, false);
  writeFileSync(join(privateDir, 'setup.json'), JSON.stringify({...setup, codeExpires:0}));
  assert.equal((await configureDatabase(input, async () => counts)).ok, false);
});
process.on('exit', () => { process.chdir(original); rmSync(temp, {recursive:true, force:true}); });
