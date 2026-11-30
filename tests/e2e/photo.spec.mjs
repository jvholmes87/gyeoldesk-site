// My profile photo step (v1.15, tested in v1.16). The browser crops a photo to a centred square WebP
// of at most 512 px and 300 KB before upload; the demo then refuses the upload like every demo write.
import { test, expect } from '@playwright/test';
import { readdir, readFile } from 'node:fs/promises';

test('a landscape photo becomes a square WebP under 300 KB', async ({ page }) => {
  await page.goto('/?org=demo#/me');
  await expect(page.locator('#app h1').first()).toBeVisible();
  const result = await page.evaluate(async () => {
    const { toAvatarBlob, MAX_BYTES, SIZE } = await import('/assets/avatar.mjs');
    const c = document.createElement('canvas'); c.width = 3000; c.height = 2000;
    const g = c.getContext('2d');
    for (let i = 0; i < 400; i++) { g.fillStyle = `hsl(${i * 37 % 360} 70% ${30 + i % 40}%)`; g.fillRect(Math.random() * 3000, Math.random() * 2000, 220, 160); }
    const src = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.95));
    const out = await toAvatarBlob(new File([src], 'test.jpg', { type: 'image/jpeg' }));
    const bmp = await createImageBitmap(out);
    return { type: out.type, size: out.size, w: bmp.width, h: bmp.height, MAX_BYTES, SIZE, inSize: src.size };
  });
  expect(result.type).toBe('image/webp');
  expect(result.size).toBeLessThanOrEqual(result.MAX_BYTES);
  expect(result.w).toBe(result.SIZE);
  expect(result.h).toBe(result.SIZE);
});

test('choosing a photo on My profile runs the whole browser step; the demo refuses the upload', async ({ page }) => {
  const dir = 'assets/demo/photos';
  const jpg = (await readdir(dir)).find((f) => f.endsWith('.jpg'));
  test.skip(!jpg, 'no demo photo to use');
  await page.goto('/?org=demo#/me');
  await expect(page.locator('#ph-in')).toBeAttached();
  await page.locator('#ph-in').setInputFiles({ name: 'me.jpg', mimeType: 'image/jpeg', buffer: await readFile(`${dir}/${jpg}`) });
  await expect(page.locator('#ph-fb.err')).toBeVisible();
  await expect(page.locator('#ph-fb')).not.toHaveText('');
});

test('a GIF is refused before any upload', async ({ page }) => {
  await page.goto('/?org=demo#/me');
  await expect(page.locator('#ph-in')).toBeAttached();
  await page.locator('#ph-in').setInputFiles({ name: 'x.gif', mimeType: 'image/gif', buffer: Buffer.from('GIF89a') });
  await expect(page.locator('#ph-fb.err')).toBeVisible();
});
