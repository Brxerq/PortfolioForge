import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { noSavedSite, open, preview, showPane } from './helpers';

test.beforeEach(async ({ page }) => {
  await noSavedSite(page);
});

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];
const card = (page: Page, label: string) => page.frameLocator(`iframe[title="${label}: small preview"]`);

async function openDesign(page: Page, isMobile: boolean) {
  await showPane(page, isMobile, 'Sections');
  await page.getByRole('complementary', { name: 'Sections' }).getByRole('button', { name: 'Design' }).click();
  await showPane(page, isMobile, 'Edit');
}

test('theme cards show the person’s own page, move by arrow keys, and Midnight keeps the name', async ({
  page,
  isMobile
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await showPane(page, isMobile, 'Edit');
  await page.getByLabel('Name').fill('Hassaan Test');
  await openDesign(page, isMobile);

  const group = page.getByRole('radiogroup', { name: 'Theme' });
  const radios = group.getByRole('radio');
  await expect(radios).toHaveCount(3);
  await expect(group.getByRole('radio', { name: 'Classic', exact: true })).toBeChecked();
  await expect(group.getByRole('radio', { name: 'Midnight', exact: true })).toBeAttached();
  await expect(group.getByRole('radio', { name: 'Forge' })).toHaveCount(0);
  // Each card draws the person's own name, in its own theme.
  for (const [label, id] of [
    ['Classic', 'classic'],
    ['Terminal', 'terminal'],
    ['Midnight', 'forge']
  ] as const) {
    await expect(card(page, label).getByRole('heading', { level: 1, name: 'Hassaan Test' })).toBeAttached();
    await expect(card(page, label).locator('html')).toHaveAttribute('data-theme', id);
  }

  // Arrow keys move between the cards and pick the one they land on.
  const html = preview(page).locator('html');
  await group.getByRole('radio', { name: 'Classic', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(group.getByRole('radio', { name: 'Terminal', exact: true })).toBeFocused();
  await expect(html).toHaveAttribute('data-theme', 'terminal');
  await page.keyboard.press('ArrowRight');
  const midnight = group.getByRole('radio', { name: 'Midnight', exact: true });
  await expect(midnight).toBeFocused();
  await expect(midnight).toBeChecked();
  await expect(html).toHaveAttribute('data-theme', 'forge');
  await page.keyboard.press('ArrowLeft');
  await expect(html).toHaveAttribute('data-theme', 'terminal');

  // A click picks Midnight too; the content stays.
  await midnight.click();
  await expect(html).toHaveAttribute('data-theme', 'forge');
  await expect(page.getByLabel('Midnight theme')).toHaveCount(0);
  await expect(page.getByRole('group', { name: 'Visitors can also switch to' })).toContainText('Classic theme');
  await showPane(page, isMobile, 'Preview');
  await expect(preview(page).getByRole('heading', { level: 1, name: 'Hassaan Test' })).toBeVisible();
  expect(errors).toEqual([]);
});

for (const mode of ['light', 'dark'] as const) {
  test(`theme cards pass axe with builder colours ${mode}`, async ({ page, isMobile }) => {
    await page.emulateMedia({ colorScheme: mode });
    await open(page);
    await openDesign(page, isMobile);
    await expect(page.getByRole('radiogroup', { name: 'Theme' }).getByRole('radio')).toHaveCount(3);
    await expect(card(page, 'Midnight').getByRole('heading', { level: 1, name: 'Hassaan' })).toBeAttached();
    // The builder names the theme Midnight, here and in the visitor list.
    await expect(page.getByLabel('Midnight theme')).toBeAttached();
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
    const result = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
    expect(result.violations).toEqual([]);
  });
}
