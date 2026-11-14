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

/** The page's own switch: a phone width may hide a copy of it, so the first visible one. */
const modeToggle = (page: Page) => preview(page).locator('[data-mode-toggle]').filter({ visible: true }).first();

/** Records each data-lens value from now on: an effect lasts under a second, too short to poll for reliably. */
const recordLens = (page: Page) =>
  preview(page)
    .locator('html')
    .evaluate((el) => {
      const seen: (string | null)[] = [];
      (window as unknown as { pfLens: typeof seen }).pfLens = seen;
      new MutationObserver(() => seen.push(el.getAttribute('data-lens'))).observe(el, {
        attributes: true,
        attributeFilter: ['data-lens']
      });
    });
const recorded = (page: Page) =>
  preview(page)
    .locator('html')
    .evaluate(() => (window as unknown as { pfLens: (string | null)[] }).pfLens);

/** Presses the preview's switch: dark, then light again. Each time the effect runs, ends, and axe passes. */
async function switchBothWays(page: Page, shape: 'shape' | 'lens') {
  const html = preview(page).locator('html');
  const toggle = modeToggle(page);
  for (const mode of ['dark', 'light']) {
    await recordLens(page);
    await toggle.click();
    await expect(html).toHaveAttribute('data-mode', mode);
    // The name says where the next press goes (WCAG 4.1.2: a screen reader hears the state).
    await expect(toggle).toHaveAccessibleName(mode === 'dark' ? /Switch to light mode$/ : /Switch to dark mode$/);
    await expect.poll(() => recorded(page)).toEqual([shape, null]);
    // The switch keeps the focus through the effect, so the keyboard can press it again.
    await expect(toggle).toBeFocused();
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

test('Theme default clears the effect and is the pressed choice when none is set', async ({ page, isMobile }) => {
  const html = await pick(page, isMobile, 'Circle');
  await showPane(page, isMobile, 'Edit');
  const group = page.getByRole('group', { name: 'Light and dark switch' });
  await group.getByRole('button', { name: 'Theme default' }).click();
  await expect(html).not.toHaveAttribute('data-mode-switch', /./);
  await expect(group.getByRole('button', { name: 'Theme default' })).toHaveAttribute('aria-pressed', 'true');
  await expect(group.getByRole('button', { name: 'Lens' })).toHaveAttribute('aria-pressed', 'false');
});

test('with reduced motion the mode switch is instant', async ({ page, isMobile }) => {
  const html = await pick(page, isMobile, 'Diamond');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await recordLens(page);
  const toggle = modeToggle(page);
  await toggle.click();
  await expect(html).toHaveAttribute('data-mode', 'dark');
  // No effect ever started: data-lens was never set.
  expect(await recorded(page)).toEqual([]);
  await expect(toggle).toBeFocused();
});
