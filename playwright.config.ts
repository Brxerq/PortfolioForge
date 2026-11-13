import path from 'node:path';
import { defineConfig, devices } from '@playwright/test';

export const SITE_FIXTURE = path.resolve('test-results', 'site-fixture');

const SITE = 'http://localhost:4173';
const BUILDER = 'http://localhost:4174';
const desktop = { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } };
const phone = { ...devices['Pixel 7'], viewport: { width: 360, height: 780 } };

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  // shortcut: 8 desktop builders with live motion starve axe past 30 s on a 16-core dev machine; 4 keeps each run
  // near 10 s. Raise it when the preview's continuous animations get cheaper.
  workers: 4,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { trace: 'on-first-retry' },
  // Tests run against built apps (run `pnpm build` first).
  webServer: [
    { command: 'node scripts/serve-static.mjs apps/site/out 4173', url: SITE, reuseExistingServer: !process.env.CI },
    {
      command: 'pnpm --filter @portfolioforge/builder exec next start --port 4174',
      url: BUILDER,
      // Saves in tests go to a scratch folder, never to the real apps/site.
      env: { PF_SITE_DIR: SITE_FIXTURE },
      reuseExistingServer: !process.env.CI
    }
  ],
  projects: [
    { name: 'desktop', testMatch: 'site.spec.ts', use: { ...desktop, baseURL: SITE } },
    { name: 'phone', testMatch: 'site.spec.ts', use: { ...phone, baseURL: SITE } },
    { name: 'builder-desktop', testMatch: 'builder.spec.ts', use: { ...desktop, baseURL: BUILDER } },
    { name: 'builder-phone', testMatch: 'builder.spec.ts', use: { ...phone, baseURL: BUILDER } }
  ]
});
