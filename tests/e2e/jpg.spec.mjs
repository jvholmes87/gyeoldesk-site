// WAR board JPG (v1.16.1). On 10 DEC 2026 "Download JPG" failed for everyone because the print fonts' CDN address
// returned 404. This runs the real button on the demo board and needs the fonts to load; it fails if the JPG is not made.
import { test, expect } from '@playwright/test';

test('Download JPG makes a JPG of the demo WAR board', async ({ page }) => {
  await page.goto('/?org=demo#/war');
  const btn = page.locator('#jpg');
  await expect(btn).toBeVisible();
  const download = page.waitForEvent('download', { timeout: 60_000 });
  await btn.click();
  const d = await download;
  expect(d.suggestedFilename()).toMatch(/^WAR_Board_\d{2}[A-Z]{3}\d{4}_(EN|KO)(_DRAFT)?\.jpg$/);
  expect(await page.locator('.toast').filter({ hasText: /JPG/ }).count()).toBe(0);
});
