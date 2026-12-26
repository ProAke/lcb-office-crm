import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const source = readFileSync(resolve(import.meta.dirname, '../src/components/PublicSiteLayout.tsx'), 'utf8');

test('public pages use one branded dark header without a duplicate nested customer header', () => {
  assert.match(source, /<header className="sticky top-0[^\"]*bg-\[#101c2a\]/);
  assert.match(source, /Laem Chabang/);
  assert.doesNotMatch(source, /border-slate-200 bg-white/);
  const customerLayout = readFileSync(resolve(import.meta.dirname, '../src/components/CustomerLayout.tsx'), 'utf8');
  assert.doesNotMatch(customerLayout, /<header|<nav/);
  assert.doesNotMatch(customerLayout, /<footer/);
  const publicFooter = readFileSync(resolve(import.meta.dirname, '../src/components/PublicFooter.tsx'), 'utf8');
  assert.match(source, /<PublicFooter \/>/);
  assert.match(publicFooter, /<footer/);
  assert.match(source, /href="\/"[\s\S]*aria-label="Laem Chabang[^\"]*หน้าแรก"/);
});

test('customer menu uses the requested order and hides news from navigation', () => {
  const start = source.indexOf('export const PUBLIC_MENU = [');
  const end = source.indexOf('] as const', start);
  assert.notEqual(start, -1);
  const menuItems = source.slice(start, end);
  const labels = [...menuItems.matchAll(/label: '([^']+)'/g)].map((match) => match[1]);
  assert.deepEqual(labels, ['โปรโมชั่น', 'สินค้า', 'รีวิว', 'สะสมคะแนน', 'แผนที่ร้าน', 'ติดต่อเรา']);
  assert.match(menuItems, /href: '\/member'/);
  assert.doesNotMatch(menuItems, /เกี่ยวกับเรา/);
  const navigation = readFileSync(resolve(import.meta.dirname, '../src/lib/public-navigation.ts'), 'utf8');
  assert.match(navigation, /maps: 'https:\/\/www\.google\.com\/maps\/search/);
  assert.match(navigation, /query_place_id=ChIJMXEB2gi5AjERV3I1v1oay7s/);
  assert.doesNotMatch(menuItems, /ข่าวสาร/);
});

test('mobile navigation keeps requested destinations in the responsive hamburger menu', () => {
  const mobileMenu = readFileSync(resolve(import.meta.dirname, '../src/components/PublicMobileMenu.tsx'), 'utf8');
  assert.match(source, /<PublicMobileMenu items=\{\[\.\.\.items\]\} \/>/);
  assert.match(mobileMenu, /aria-expanded=\{open\}/);
  assert.match(mobileMenu, /aria-controls="public-mobile-navigation"/);
  assert.match(mobileMenu, /Escape/);
  assert.match(mobileMenu, /onClick=\{\(\) => setOpen\(false\)\}/);
});
