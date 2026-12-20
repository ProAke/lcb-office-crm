import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const source = readFileSync(resolve(import.meta.dirname, '../src/app/(public)/layout.tsx'), 'utf8');

test('public navigation uses one branded dark header instead of a separate white strip', () => {
  assert.match(source, /<header className="sticky top-0[^\"]*bg-\[#101c2a\]/);
  assert.match(source, /Laem Chabang/);
  assert.doesNotMatch(source, /border-slate-200 bg-white/);
});

test('mobile navigation exposes all destinations in an accessible hamburger disclosure', () => {
  assert.match(source, /<details className="relative lg:hidden">/);
  assert.match(source, /<summary aria-label="เปิดเมนูนำทาง"/);
  assert.match(source, /<nav aria-label="เมนูลูกค้า"/);
  for (const href of ["'/offers'", "'/shop'", "'/member'", "'/news'", "'/contactus'"]) assert.ok(source.includes(href), `${href} remains in navigation`);
  assert.match(source, /facebook/);
  assert.match(source, /review/);
});
