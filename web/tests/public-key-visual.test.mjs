import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../src');
const publicPages = [
  'app/(public)/about/page.tsx',
  'app/(public)/cart/page.tsx',
  'app/(public)/contactus/page.tsx',
  'app/(public)/member/page.tsx',
  'app/(public)/news/page.tsx',
  'app/(public)/offers/page.tsx',
  'app/(public)/offers/[id]/page.tsx',
  'app/(public)/privacy/page.tsx',
  'app/(public)/reviews/page.tsx',
  'app/(public)/shop/page.tsx',
  'app/(public)/terms/page.tsx',
];

test('all public content pages include the reusable full-width Key Visual', () => {
  for (const path of publicPages) {
    const source = readFileSync(resolve(root, path), 'utf8');
    assert.match(source, /PublicPageHero/, `${path} uses PublicPageHero`);
  }
});

test('Key Visual has responsive full-bleed image, contrast overlays, and local branded image choices', () => {
  const hero = readFileSync(resolve(root, 'components/PublicPageHero.tsx'), 'utf8');
  assert.match(hero, /min-h-\[clamp\(/);
  assert.match(hero, /w-full.*object-cover/s);
  assert.match(hero, /linear-gradient/);
  assert.match(hero, /member-benefits\.png/);
  assert.match(hero, /service-login\.jpg/);
});

test('about page recreates the reference page structure with alternating full-width service stories', () => {
  const about = readFileSync(resolve(root, 'app/(public)/about/page.tsx'), 'utf8');
  assert.match(about, /grid-cols-2/);
  assert.match(about, /order-2/);
  assert.match(about, /Image src=\{care\}/);
  assert.match(about, /Image src=\{workshop\}/);
  assert.match(about, /contactus/);
});

test('public root directly renders the About page for logged-out visitors and redirects signed-in users', () => {
  const home = readFileSync(resolve(root, 'app/page.tsx'), 'utf8');
  assert.match(home, /if \(session\) redirect\("\/dashboard"\)/);
  assert.match(home, /return <PublicSiteLayout><AboutPage \/><\/PublicSiteLayout>/);
});
