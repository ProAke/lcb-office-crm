import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const source = readFileSync(resolve(import.meta.dirname, '../src/app/(public)/layout.tsx'), 'utf8');

test('public pages use one branded dark header without a duplicate nested customer header', () => {
  assert.match(source, /<header className="sticky top-0[^\"]*bg-\[#101c2a\]/);
  assert.match(source, /Laem Chabang/);
  assert.doesNotMatch(source, /border-slate-200 bg-white/);
  const customerLayout = readFileSync(resolve(import.meta.dirname, '../src/components/CustomerLayout.tsx'), 'utf8');
  assert.doesNotMatch(customerLayout, /<header|<nav/);
  assert.match(customerLayout, /<footer/);
});

test('mobile navigation keeps all public destinations in the responsive hamburger menu', () => {
  const mobileMenu = readFileSync(resolve(import.meta.dirname, '../src/components/PublicMobileMenu.tsx'), 'utf8');
  assert.match(source, /<PublicMobileMenu items=\{items\} \/>/);
  assert.match(mobileMenu, /aria-expanded=\{open\}/);
  assert.match(mobileMenu, /aria-controls="public-mobile-navigation"/);
  assert.match(mobileMenu, /Escape/);
  assert.match(mobileMenu, /onClick=\{\(\) => setOpen\(false\)\}/);
  for (const href of ["'/offers'", "'/shop'", "'/member'", "'/news'", "'/contactus'"]) assert.ok(source.includes(href), `${href} remains in navigation`);
  assert.match(source, /facebook/);
  assert.match(source, /review/);
});
