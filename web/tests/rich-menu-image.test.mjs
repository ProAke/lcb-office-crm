import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const assetPath = resolve(root, 'public/line-richmenu-lcb.jpg');
const component = readFileSync(resolve(root, 'src/app/(app)/line-rich-menu/RichMenuManager.tsx'), 'utf8');
const imageRoute = readFileSync(resolve(root, 'src/app/api/line/rich-menu/[id]/image/route.ts'), 'utf8');

function jpegSize(buffer) {
  assert.equal(buffer[0], 0xff);
  assert.equal(buffer[1], 0xd8);
  let offset = 2;
  while (offset < buffer.length) {
    if (buffer[offset] !== 0xff) { offset += 1; continue; }
    while (buffer[offset] === 0xff) offset += 1;
    const marker = buffer[offset++];
    if ([0xd8, 0xd9].includes(marker) || (marker >= 0xd0 && marker <= 0xd7)) continue;
    const segmentLength = buffer.readUInt16BE(offset);
    if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker)) {
      return { width: buffer.readUInt16BE(offset + 5), height: buffer.readUInt16BE(offset + 3) };
    }
    offset += segmentLength;
  }
  throw new Error('JPEG dimensions not found');
}

test('bundled Rich Menu image exists, is valid JPEG, and fits LINE dimensions/size limit', () => {
  const image = readFileSync(assetPath);
  assert.deepEqual(jpegSize(image), { width: 2500, height: 1686 });
  assert.ok(statSync(assetPath).size > 0 && statSync(assetPath).size <= 1024 * 1024);
});

test('Rich Menu form previews its bundled image and each listed menu requests its LINE image', () => {
  assert.match(component, /src="\/line-richmenu-lcb\.jpg"/);
  assert.match(component, /\/image/);
  assert.match(component, /โหลดภาพจาก LINE ไม่สำเร็จ/);
});

test('LINE image proxy requires a signed-in non-bootstrap session and validates image type/size', () => {
  assert.match(imageRoute, /if \(!user\).*401/s);
  assert.match(imageRoute, /if \(user\.bootstrap\).*403/s);
  assert.match(imageRoute, /const ID = \/\^richmenu-/);
  assert.match(imageRoute, /contentType !== "image\/jpeg" && contentType !== "image\/png"/);
  assert.match(imageRoute, /image\.byteLength > 1024 \* 1024/);
  assert.match(imageRoute, /private, no-store/);
});
