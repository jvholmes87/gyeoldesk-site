import { test } from 'node:test';
import assert from 'node:assert/strict';
import { squareCrop, photoName, checkInput, MAX_BYTES, SIZE } from '../assets/avatar.mjs';

test('crop is the largest centred square', () => {
  assert.deepEqual(squareCrop(4000, 3000), { sx: 500, sy: 0, s: 3000 });
  assert.deepEqual(squareCrop(1080, 1920), { sx: 0, sy: 420, s: 1080 });
  assert.deepEqual(squareCrop(512, 512), { sx: 0, sy: 0, s: 512 });
});
test('photo path is one file per person in the company folder', () => {
  assert.equal(photoName('org-1', 'ro-9'), 'org-1/ro-9.webp');
});
test('only JPG, PNG and WebP under 15 MB are taken', () => {
  assert.equal(checkInput(null), 'none');
  assert.equal(checkInput({ type: 'image/heic', size: 1000 }), 'type');
  assert.equal(checkInput({ type: 'image/gif', size: 1000 }), 'type');
  assert.equal(checkInput({ type: 'image/jpeg', size: 16 * 1024 * 1024 }), 'big');
  assert.equal(checkInput({ type: 'image/png', size: 2_000_000 }), '');
});
test('limits match the storage bucket (300 KB, 512 px)', () => {
  assert.equal(MAX_BYTES, 307200); assert.equal(SIZE, 512);
});
