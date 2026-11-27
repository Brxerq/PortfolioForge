import fs from 'node:fs';
import { expect, type Page } from '@playwright/test';

// Shared by every builder spec. All specs run against one builder with one scratch site folder, one scratch
// settings file and the fake AI provider (see playwright.config.ts), so a spec must not write the settings
// file: answer `/api/settings` with `page.route` when a test needs other settings.

/** Makes the builder see "no saved site", so it starts from the demo. Call it in `beforeEach`. */
export const noSavedSite = (page: Page) =>
  page.route('**/api/site', (route) =>
    route.request().method() === 'GET' ? route.fulfill({ status: 404, json: { error: 'none' } }) : route.continue()
  );

// By class, not title: the title follows the builder language.
export const preview = (page: Page) => page.frameLocator('iframe.pf-frame');

/** Skips the welcome wizard, however many steps it has. */
export async function closeWizard(page: Page) {
  const wizard = page.locator('dialog.pf-wizard[open]');
  await expect(wizard).toBeVisible();
  for (let step = 0; step < 20 && (await wizard.isVisible()); step++)
    await wizard.getByRole('button', { name: 'Skip' }).click();
  await expect(wizard).toBeHidden();
}

/** Opens the builder on the demo, past the wizard. */
export async function open(page: Page) {
  await page.goto('/');
  await closeWizard(page);
  // The first preview of a run can take longer than the 5 s default on a cold CI runner.
  await expect(preview(page).getByRole('heading', { level: 1, name: 'Hassaan' })).toBeAttached({ timeout: 30_000 });
}

/** On a phone only one pane shows at a time. */
export async function showPane(page: Page, isMobile: boolean, name: 'Sections' | 'Preview' | 'Edit') {
  if (isMobile) await page.getByRole('navigation', { name: 'Panels' }).getByRole('button', { name }).click();
}

/** A line for an AI instruction or CV text that tells the fake provider what to reply. */
export const fakeSays = (rule: {
  reply?: unknown;
  set?: Record<string, unknown>;
  section?: unknown;
  design?: unknown;
  wait?: number;
  error?: string;
  status?: number;
}) => `FAKE ${JSON.stringify(rule)}`;

/** The parts of a config the layout tests change. */
export type Config = {
  profile: { name: string };
  site: { language?: string };
  look: Record<string, unknown>;
  chrome: { navSections?: string[] };
  sections: { id: string; kind: string; variant?: string; style?: Record<string, unknown> }[];
};
/** The shipped demo config, read fresh each time. */
export const demo = () => JSON.parse(fs.readFileSync('apps/site/portfolio.config.json', 'utf8')) as Config;
/** The builder's own preview page at the window's full width, showing `config` in `theme`, as the builder sends it. */
export async function showConfig(page: Page, config: Config, theme = 'studio') {
  Object.assign(config.look, {
    theme,
    palette: theme === 'studio' ? 'poster' : 'ember',
    fonts: 'default',
    motion: 'none'
  });
  await page.goto('/preview');
  await expect
    .poll(async () => {
      await page.evaluate(
        (config) => window.postMessage({ type: 'config', config, selected: null, changed: null }, location.origin),
        config
      );
      return page.locator('html').getAttribute('data-theme');
    })
    .toBe(theme);
  await expect(page.locator('.pf-section').first()).toBeAttached();
}
