import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { canUseAdminActions, canUseOperationalActions } from '../src/lib/action-access.ts';

const read = (path) => readFileSync(resolve(import.meta.dirname, path), 'utf8');

test('operational mutations require a signed-in admin or staff user and deny bootstrap', () => {
  assert.equal(canUseOperationalActions({ role: 'admin' }), true);
  assert.equal(canUseOperationalActions({ role: 'staff' }), true);
  for (const user of [null, undefined, { role: 'viewer' }, { role: 'manager' }, { role: 'admin', bootstrap: true }, { role: 'staff', bootstrap: true }]) {
    assert.equal(canUseOperationalActions(user), false);
  }
});

test('admin-only actions reject staff, viewers, missing sessions and temporary setup users', () => {
  assert.equal(canUseAdminActions({ role: 'admin' }), true);
  for (const user of [null, undefined, { role: 'viewer' }, { role: 'staff' }, { role: 'admin', bootstrap: true }, { role: 'unknown' }]) {
    assert.equal(canUseAdminActions(user), false);
  }
});

test('every service/chat/customer Server Action checks authorization inside the action', () => {
  const cases = [
    ['../src/app/(app)/service/actions.ts', ['createBookingAction', 'advanceBookingAction', 'cancelBookingAction', 'advanceJobAction'], 'canUseOperationalActions'],
    ['../src/app/(app)/chat/actions.ts', ['sendReplyAction', 'askAiAction', 'toggleAiAction', 'markReadAction', 'simulateIncomingAction'], 'canUseOperationalActions'],
    ['../src/app/(app)/customers/actions.ts', ['createCustomerAction', 'updateCustomerAction'], 'canUseAdminActions'],
  ];
  for (const [file, names, guard] of cases) {
    const source = read(file);
    for (const name of names) {
      const start = source.indexOf(`export async function ${name}`);
      assert.notEqual(start, -1, `${name} exists`);
      const next = source.indexOf('\nexport async function ', start + 1);
      const body = source.slice(start, next === -1 ? undefined : next);
      assert.ok(body.includes('await getSession()'), `${name} reads the current session`);
      assert.ok(body.includes(guard), `${name} enforces ${guard}`);
    }
  }
});

test('admin integrations reject bootstrap sessions', () => {
  const richMenu = read('../src/app/api/line/rich-menu/route.ts');
  assert.match(richMenu, /if \(user\.bootstrap\)/);
  assert.match(richMenu, /canUseAdminActions\(user\)/);
  for (const file of ['../src/app/(app)/settings/channel-actions.ts', '../src/app/(app)/settings/database-actions.ts', '../src/app/(app)/publish/actions.ts', '../src/app/(app)/publish/html-draft-action.ts']) {
    assert.match(read(file), /canUseAdminActions\(/, `${file} uses the admin guard`);
  }
});
