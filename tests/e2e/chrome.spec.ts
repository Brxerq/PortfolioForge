import { expect, test } from '@playwright/test';
import { noSavedSite, open, preview, showPane } from './helpers';

// The Design step's "Nav, footer and dock" group: the nav section picker sets chrome.navSections, in order, and the
// footer and dock choices reach the preview.

test.beforeEach(({ page }) => noSavedSite(page));

test('the nav section picker sets the links of the nav, in order', async ({ page, isMobile }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page.getByRole('complementary', { name: 'Sections' }).getByRole('button', { name: 'Design' }).click();
  await showPane(page, isMobile, 'Edit');
  const group = page.getByRole('group', { name: 'Nav sections' });
  const links = () =>
    preview(page)
      .locator('header nav')
      .first()
      .locator('a')
      .evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  const own = await links();
  expect(own.length).toBeGreaterThan(0);

  const pick = group.getByLabel('Section to add');
  const add = group.getByRole('button', { name: 'Add to Nav sections' });
  await pick.selectOption('contact');
  await add.click();
  await pick.selectOption('education');
  await add.click();
  await expect.poll(links).toEqual(['#contact', '#education']);
  await expect(group).toContainText('(2 of 8)');

  // Up on the second one swaps them, by keyboard.
  const second = group.locator('[data-nav-section="education"]');
  await second.getByRole('button', { name: /up$/i }).focus();
  await page.keyboard.press('Enter');
  await expect.poll(links).toEqual(['#education', '#contact']);
  // Up is off on the first row now: the focus stays on the moved row, on its Down button.
  await expect(second.getByRole('button', { name: /down$/i })).toBeFocused();

  // The last one out: the theme's own links come back.
  await group
    .locator('[data-nav-section="education"]')
    .getByRole('button', { name: /^Remove/ })
    .click();
  await group
    .locator('[data-nav-section="contact"]')
    .getByRole('button', { name: /^Remove/ })
    .click();
  await expect.poll(links).toEqual(own);

  // The footer and the dock reach the preview.
  await page.getByLabel('Footer', { exact: true }).selectOption('columns');
  await expect(preview(page).locator('footer[data-foot="columns"]')).toBeAttached();
  await page.getByLabel('Dock', { exact: true }).selectOption('command');
  await expect(preview(page).locator('[data-classic]')).toHaveAttribute('data-dock', 'command');
  expect(errors).toEqual([]);
});
