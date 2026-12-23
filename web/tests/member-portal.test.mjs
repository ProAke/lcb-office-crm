import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const page = readFileSync(resolve(import.meta.dirname, '../src/app/(public)/member/page.tsx'), 'utf8');

test('member portal separates registration from existing member account and covers key features', () => {
  for (const marker of ['id="register"', 'id="member-account"', 'คะแนนสะสม', 'ประวัติคะแนน', 'ของรางวัลและแลกคะแนน', 'รถและประวัติบริการ']) {
    assert.ok(page.includes(marker), `member page contains ${marker}`);
  }
});

test('registration copy does not promise unimplemented member creation or automatic phone linking', () => {
  assert.match(page, /ยังไม่สร้างสมาชิกใหม่หรือเชื่อมบัญชีด้วยเบอร์โทรอัตโนมัติ/);
  assert.match(page, /ยังไม่ได้เปิดแบบฟอร์มบันทึกสมาชิกจริง/);
  assert.doesNotMatch(page, /INSERT INTO `?tb_member/i);
});

test('member balance comes from linked member data and invalid values are not invented', () => {
  assert.match(page, /MEMBER_BY_LINE_QUERY/);
  assert.match(page, /ledgerReady \? ledger\?\.balance : member\.points/);
  assert.match(page, /Number\.isFinite\(points\) && points >= 0/);
  assert.match(page, /ไม่มีการใช้แต้มตัวอย่างแทนข้อมูลจริง/);
});
