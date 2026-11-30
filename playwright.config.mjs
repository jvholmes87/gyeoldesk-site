// UI tests (v1.16): the demo company in a real browser, at phone and desktop width, in Korean and English.
// Demo mode answers every data request from assets/demo/data.json, so no test ever reaches GNC's records.
import { defineConfig } from '@playwright/test';

const local = process.env.PW_CHROME_PATH ? { launchOptions: { executablePath: process.env.PW_CHROME_PATH } } : {};

export default defineConfig({
  testDir: 'tests/e2e',
  testMatch: /.*\.spec\.mjs$/,
  outputDir: 'test-results/output',
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 1,
  reporter: [['list'], ['json', { outputFile: 'test-results/results.json' }]],
  use: { baseURL: 'http://127.0.0.1:4173', serviceWorkers: 'block', ...local },
  webServer: { command: 'node tests/e2e/serve.mjs', url: 'http://127.0.0.1:4173/index.html', reuseExistingServer: !process.env.CI, timeout: 15_000 },
  projects: [
    { name: 'phone', use: { browserName: 'chromium', viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } },
    { name: 'desktop', use: { browserName: 'chromium', viewport: { width: 1280, height: 800 } } },
  ],
});
