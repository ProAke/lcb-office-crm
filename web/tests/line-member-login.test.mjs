import test from 'node:test';
import assert from 'node:assert/strict';
import { loginConfig, validClaims, sameState, challenge, MEMBER_BY_LINE_QUERY } from '../src/lib/line/member-login.ts';
const env = { NODE_ENV: 'production', LINE_LOGIN_CHANNEL_ID: '1234567890', LINE_LOGIN_CHANNEL_SECRET: 'secret', LINE_MEMBER_SESSION_SECRET: 'x'.repeat(32), LINE_LOGIN_ORIGIN: 'https://app.example.com' };
const config = loginConfig(env);
test('requires separate login credentials, secret and exact HTTPS origin', () => {
  assert.ok(config); assert.equal(loginConfig({...env, LINE_LOGIN_ORIGIN:'http://app.example.com'}), null);
  assert.equal(loginConfig({...env, LINE_LOGIN_ORIGIN:'https://app.example.com/path'}), null);
  assert.equal(loginConfig({...env, LINE_MEMBER_SESSION_SECRET:'short'}), null);
  assert.equal(loginConfig({...env, LINE_LOGIN_CHANNEL_ID:''}), null);
});
test('checks issuer, audience, expiry, nonce and subject after LINE verify', () => {
  const claims = {iss:'https://access.line.me', aud:env.LINE_LOGIN_CHANNEL_ID, exp:2000, nonce:'nonce', sub:'U'+'a'.repeat(32)};
  assert.equal(validClaims(claims, config, 'nonce', 1000), true);
  for (const change of [{iss:'bad'}, {aud:'bad'}, {exp:999}, {nonce:'wrong'}, {sub:'other'}]) assert.equal(validClaims({...claims,...change}, config,'nonce',1000),false);
});
test('compares state and generates S256 challenge', () => {
  assert.equal(sameState('x','x'), true); assert.equal(sameState('x','xx'), false); assert.equal(sameState('',''), false);
  assert.equal(challenge('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk'), 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM');
  assert.match(MEMBER_BY_LINE_QUERY, /WHERE `line_user_id` = \? LIMIT 2/);
});

test('member login diagnostics show only field names and states, no credential values', async () => {
  const {memberLoginChecks} = await import('../src/lib/line/member-login.ts');
  const broken={...env, LINE_LOGIN_CHANNEL_SECRET:'  sensitive-secret ', LINE_LOGIN_ORIGIN:'https://app.example.com/path', LINE_MEMBER_SESSION_SECRET:''};
  const checks=memberLoginChecks(broken);
  assert.deepEqual(checks.map(c=>c.state),['ready','invalid','missing','invalid']);
  assert.equal(loginConfig(broken),null);
  assert.equal(JSON.stringify(checks).includes('sensitive-secret'),false);
  assert.equal(JSON.stringify(checks).includes('1234567890'),false);
  assert.ok(memberLoginChecks(env).every(c=>c.state==='ready'));
  assert.equal(loginConfig({...env,LINE_LOGIN_CHANNEL_SECRET:'  '}),null);
});
