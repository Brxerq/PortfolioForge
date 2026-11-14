import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { noSavedSite, open, preview, showPane } from './helpers';

// look.style.modeSwitch: the preview's light/dark switch reveals the new mode with the picked effect, and the
// page still passes axe once it is over. Lens is Classic's own effect; with an effect set, Terminal uses it too.

test.beforeEach(({ page }) => noSavedSite(page));

const EFFECTS = ['Circle', 'Square', 'Triangle', 'Diamond', 'Wipe'];

/** Opens Design, picks `theme` (if given) and the switch effect, then shows the preview. */
async function pick(page: Page, isMobile: boolean, effect: string, theme?: string) {
  await page.emulateMedia({ reducedMotion: 'no-preference', colorScheme: 'light' });
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page.getByRole('complementary', { name: 'Sections' }).getByRole('button', { name: 'Design' }).click();
  await showPane(page, isMobile, 'Edit');
  if (theme) await page.getByRole('radiogroup', { name: 'Theme' }).getByRole('radio', { name: theme }).click();
  await page.getByLabel('Mode').selectOption('light');
  await page.getByRole('group', { name: 'Light and dark switch' }).getByRole('button', { name: effect }).click();
  const html = preview(page).locator('html');
  await expect(html).toHaveAttribute('data-mode-switch', effect.toLowerCase());
  await showPane(page, isMobile, 'Preview');
  return html;
}

async function axe(page: Page) {
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .exclude('.pf-theme-thumb iframe')
    .analyze();
  expect(result.violations).toEqual([]);
}

/** Presses the preview's switch: dark, then light again. Each time the effect runs, ends, and axe passes. */
async function switchBothWays(page: Page, shape: 'shape' | 'lens') {
  const html = preview(page).locator('html');
  const toggle = preview(page).locator('[data-mode-toggle]').first();
  for (const mode of ['dark', 'light']) {
    // Records each data-lens value: the effect lasts under a second, too short to poll for reliably.
    await html.evaluate((el) => {
      const seen: (string | null)[] = [];
      (window as unknown as { pfLens: typeof seen }).pfLens = seen;
      new MutationObserver(() => seen.push(el.getAttribute('data-lens'))).observe(el, {
        attributes: true,
        attributeFilter: ['data-lens']
      });
    });
    await toggle.click();
    await expect(html).toHaveAttribute('data-mode', mode);
    await expect
      .poll(() => html.evaluate(() => (window as unknown as { pfLens: (string | null)[] }).pfLens))
      .toEqual([shape, null]);
    await axe(page);
  }
}

for (const effect of EFFECTS)
  test(`mode switch ${effect} in Classic reveals the new mode and passes axe`, async ({ page, isMobile }) => {
    test.slow(); // Two axe runs.
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await pick(page, isMobile, effect);
    await switchBothWays(page, 'shape');
    expect(errors).toEqual([]);
  });

test('mode switch Circle in Terminal reveals the new mode and passes axe', async ({ page, isMobile }) => {
  test.slow();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await pick(page, isMobile, 'Circle', 'Terminal');
  await expect(preview(page).locator('html')).toHaveAttribute('data-theme', 'terminal');
  await switchBothWays(page, 'shape');
  expect(errors).toEqual([]);
});

test('mode switch Lens stays the glass circle in Classic', async ({ page, isMobile }) => {
  test.slow();
  await pick(page, isMobile, 'Lens');
  await switchBothWays(page, 'lens');
});

test('with reduced motion the mode switch is instant', async ({ page, isMobile }) => {
  const html = await pick(page, isMobile, 'Diamond');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await preview(page).locator('[data-mode-toggle]').first().click();
  await expect(html).toHaveAttribute('data-mode', 'dark');
  await expect(html).not.toHaveAttribute('data-lens', /.*/);
});
