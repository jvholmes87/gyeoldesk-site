// Every page of the demo company, in Korean and English, at phone and desktop width (v1.16).
// Each page must load without a script error and with no serious or critical accessibility problem
// (axe-core, WCAG 2.1 A and AA). A full-page screenshot of each is saved for the pull request.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';

const PAGES = [
  ['home', '#/'],
  ['war', '#/war'],
  ['contacts', '#/contacts'],
  ['submittals', '#/submittals'],
  ['org-chart', '#/org'],
  ['users-access', '#/access'],
  ['departments-ranks', '#/structure'],
  ['my-profile', '#/me'],
  ['coming-soon', '#/projects'],
];
const GATING = ['serious', 'critical'];

async function open(page, lang, hash) {
  await page.addInitScript((l) => { try { localStorage.setItem('gd.lang', l); } catch {} }, lang);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`/?org=demo${hash}`);
  await expect(page.locator('#app h1').first()).toBeVisible();
  await expect(page.locator('#app .empty:visible', { hasText: /^…$/ })).toHaveCount(0);   // closed sections load when opened
  await page.evaluate(() => document.fonts?.ready);
  return errors;
}

async function check(page, testInfo, name) {
  const shot = `test-results/screens/${testInfo.project.name}-${name}.png`;
  await page.screenshot({ path: shot, fullPage: true });
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  await mkdir('test-results/a11y', { recursive: true });
  const found = result.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help,
    nodes: v.nodes.slice(0, 10).map((n) => {
      const d = n.any?.[0]?.data || {};
      return d.fgColor ? `${n.target.join(' ')}  (${d.fgColor} on ${d.bgColor}, ${d.contrastRatio}:1, needs ${d.expectedContrastRatio})` : n.target.join(' ');
    }) }));
  await writeFile(`test-results/a11y/${testInfo.project.name}-${name}.json`, JSON.stringify(found, null, 2));
  const blocking = found.filter((v) => GATING.includes(v.impact));
  expect(blocking, `serious or critical accessibility problems on ${name}:\n${JSON.stringify(blocking, null, 2)}`).toEqual([]);
}

for (const lang of ['ko', 'en']) {
  for (const [name, hash] of PAGES) {
    test(`${name} (${lang})`, async ({ page }, testInfo) => {
      const errors = await open(page, lang, hash);
      expect(await page.locator('html').getAttribute('lang')).toBe(lang);
      await check(page, testInfo, `${name}-${lang}`);
      expect(errors, 'script errors').toEqual([]);
    });
  }

  test(`war project card (${lang})`, async ({ page }, testInfo) => {
    const errors = await open(page, lang, '#/war');
    const card = page.locator('#app a[href^="#/war/"]').first();
    await expect(card).toBeVisible();
    await card.click();
    await expect(page.locator('#app h1').first()).toBeVisible();
    await check(page, testInfo, `war-project-${lang}`);
    expect(errors, 'script errors').toEqual([]);
  });
}

test('public home page (no company)', async ({ page }, testInfo) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/');
  await expect(page.locator('h1').first()).toBeVisible();
  await check(page, testInfo, 'public-home');
  expect(errors, 'script errors').toEqual([]);
});
