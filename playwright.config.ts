import path from 'node:path';
import { defineConfig, devices } from '@playwright/test';

export const SITE_FIXTURE = path.resolve('test-results', 'site-fixture');

// Another checkout can run on its own ports beside this one.
const SITE_PORT = process.env.PF_E2E_SITE_PORT ?? '4173';
const BUILDER_PORT = process.env.PF_E2E_BUILDER_PORT ?? '4174';
const SITE = `http://localhost:${SITE_PORT}`;
const BUILDER = `http://localhost:${BUILDER_PORT}`;
const desktop = { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } };
const phone = { ...devices['Pixel 7'], viewport: { width: 360, height: 780 } };

// Every spec in tests/e2e but the site's runs against the builder: a new spec file needs no line here.
const BUILDER_SPECS = { testMatch: '*.spec.ts', testIgnore: 'site.spec.ts' };

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  // shortcut: 8 desktop builders with live motion starve axe past 30 s on a 16-core dev machine; 4 keeps each run
  // near 10 s. Raise it when the preview's continuous animations get cheaper.
  // On CI, 4 vCPU also run the site and the builder servers: 2 workers keep each test near its time alone.
  workers: process.env.CI ? 2 : 4,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { trace: 'on-first-retry' },
  // A copy of the site with two more languages under a sub-path, for site-languages.spec.ts.
  globalSetup: './tests/e2e/langs-fixture.ts',
  // Tests run against built apps (run `pnpm build` first).
  webServer: [
    {
      command: `node scripts/serve-static.mjs apps/site/out ${SITE_PORT}`,
      url: SITE,
      reuseExistingServer: !process.env.CI
    },
    {
      command: `pnpm --filter @portfolioforge/builder exec next start --hostname 127.0.0.1 --port ${BUILDER_PORT}`,
      url: BUILDER,
      // Saves, settings and exports in tests go to scratch files, never to the real apps/site or settings file.
      // AI requests go to the fake provider: no key, no network.
      env: {
        PF_SITE_DIR: SITE_FIXTURE,
        PF_SETTINGS_FILE: path.resolve('test-results', 'settings.local.json'),
        PF_EXPORT_DIR: path.resolve('test-results', 'export'),
        PF_AI_FAKE: '1'
      },
      // Never a builder started by hand: it would hold the real settings file and no fake provider.
      reuseExistingServer: false
    }
  ],
  projects: [
    { name: 'desktop', testMatch: 'site.spec.ts', use: { ...desktop, baseURL: SITE } },
    { name: 'phone', testMatch: 'site.spec.ts', use: { ...phone, baseURL: SITE } },
    { name: 'builder-desktop', ...BUILDER_SPECS, use: { ...desktop, baseURL: BUILDER } },
    { name: 'builder-phone', ...BUILDER_SPECS, use: { ...phone, baseURL: BUILDER } }
  ]
});
