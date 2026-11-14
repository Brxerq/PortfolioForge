import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { noSavedSite, open, showPane } from './helpers';

test.beforeEach(async ({ page }) => {
  await noSavedSite(page);
});

async function openScore(page: Page, isMobile: boolean) {
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page
    .getByRole('complementary', { name: 'Sections' })
    .getByRole('button', { name: 'Score', exact: true })
    .click();
  return page.getByRole('region', { name: 'Editor' });
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the Score step shows the score, its categories and suggestions, and passes axe, ${colorScheme}`, async ({
    page,
    isMobile
  }) => {
    await page.emulateMedia({ colorScheme });
    const editor = await openScore(page, isMobile);
    await expect(editor.getByRole('heading', { name: 'Score' })).toBeVisible();
    // The demo has no web address, social image or favicon, and one project with no link.
    await expect(editor.locator('.pf-score-number')).toHaveText(/^\d{1,3}$/);
    for (const name of ['Content', 'SEO', 'Accessibility', 'Design'])
      await expect(editor.getByText(name, { exact: true })).toBeVisible();
    await expect(editor.getByText('Local checks only')).toBeVisible();
    await expect(editor.getByText('Add the web address the site will live at.')).toBeVisible();
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(axe.violations).toEqual([]);
  });
}

test('the score goes up when a suggestion is fixed', async ({ page, isMobile }) => {
  const editor = await openScore(page, isMobile);
  const before = Number(await editor.locator('.pf-score-number').textContent());
  await showPane(page, isMobile, 'Sections');
  await page
    .getByRole('complementary', { name: 'Sections' })
    .getByRole('button', { name: 'Site', exact: true })
    .click();
  await editor.getByLabel('Web address').fill('https://example.com');
  await showPane(page, isMobile, 'Sections');
  await page
    .getByRole('complementary', { name: 'Sections' })
    .getByRole('button', { name: 'Score', exact: true })
    .click();
  await expect(editor.getByText('Add the web address the site will live at.')).toHaveCount(0);
  expect(Number(await editor.locator('.pf-score-number').textContent())).toBeGreaterThan(before);
});

const scoreStep = async (page: Page, isMobile: boolean) => {
  await showPane(page, isMobile, 'Sections');
  await page
    .getByRole('complementary', { name: 'Sections' })
    .getByRole('button', { name: 'Score', exact: true })
    .click();
};

test('a suggestion click opens its field', async ({ page, isMobile }) => {
  const editor = await openScore(page, isMobile);
  await editor.getByRole('button', { name: 'Add the web address the site will live at.' }).press('Enter');
  await expect(editor.getByRole('heading', { name: 'Site', exact: true })).toBeVisible();
  await expect(editor.getByLabel('Web address')).toBeFocused();
  // A field inside a list item: the item opens.
  await scoreStep(page, isMobile);
  await editor.getByRole('button', { name: /^Add a link to / }).click();
  const focused = editor.locator('details.pf-item[open] input:focus');
  await expect(focused).toHaveCount(1);
  await expect(focused).toHaveAccessibleName(/^Link/);
});

test('a problem in the hero, which has its own editor, opens its field', async ({ page, isMobile }) => {
  const editor = await openScore(page, isMobile);
  await showPane(page, isMobile, 'Sections');
  await page
    .getByRole('complementary', { name: 'Sections' })
    .getByRole('button', { name: 'Hero', exact: true })
    .click();
  await editor.getByRole('group', { name: 'Button 1' }).getByLabel('Link').fill('nope');
  await scoreStep(page, isMobile);
  await editor
    .getByRole('button', { name: /^Fix: / })
    .first()
    .click();
  await expect(editor.getByRole('group', { name: 'Button 1' }).getByLabel('Link')).toBeFocused();
});
