import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TEAM_ACTIONS, proposedTeamPermission as permit } from '../src/lib/team-permissions.ts';

test('admin has all defined operations except another person own-profile action', () => {
  for (const action of TEAM_ACTIONS) assert.equal(permit('admin', action, true), true, action);
  assert.equal(permit('admin', 'profile.edit-own', false), false);
});
test('manager reads finances and operations but cannot write or access administrative settings', () => {
  for (const action of ['finance.read','general.read','appointments.read','customers.read','promotion.read','products.read']) assert.equal(permit('manager', action), true, action);
  for (const action of ['finance.write','appointments.write','customers.reply','promotion.send-approved','products.sell','stock.add','team.manage','connections.manage']) assert.equal(permit('manager', action), false, action);
});
test('staff operational actions granted but no finance, pricing or administration', () => {
  for (const action of ['appointments.write','customers.reply','promotion.send-approved','products.sell','stock.add']) assert.equal(permit('staff', action), true, action);
  for (const action of ['finance.read','finance.write','product.manage','team.manage','connections.manage']) assert.equal(permit('staff', action), false, action);
});
test('own profile and fail closed for unknown roles and actions', () => {
  for (const role of ['admin','manager','staff']) { assert.equal(permit(role,'profile.edit-own',true),true); assert.equal(permit(role,'profile.edit-own',false),false); }
  for (const role of ['user','viewer','Manager','']) assert.equal(permit(role,'general.read'),false);
  assert.equal(permit('admin','unexpected.action',true),false);
});
