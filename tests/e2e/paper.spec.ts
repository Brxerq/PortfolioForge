import { expect, test, type Page } from '@playwright/test';
import { noSavedSite, open, preview, showPane } from './helpers';

test.beforeEach(async ({ page }) => {
  await noSavedSite(page);
});

async function pickPaper(page: Page, isMobile: boolean) {
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page.getByRole('complementary', { name: 'Sections' }).getByRole('button', { name: 'Design' }).click();
  await showPane(page, isMobile, 'Edit');
  await page.getByRole('radiogroup', { name: 'Theme' }).getByRole('radio', { name: 'Paper', exact: true }).click();
  await expect(preview(page).locator('html')).toHaveAttribute('data-theme', 'paper');
  await showPane(page, isMobile, 'Preview');
}

test('theme Paper: the index strip under the masthead links the sections', async ({ page, isMobile }) => {
  await pickPaper(page, isMobile);
  const links = preview(page).getByRole('navigation', { name: 'Contents' }).getByRole('link');
  await expect(links.first()).toBeVisible();
  await expect(links.first()).toHaveAttribute('href', /^#/);
});

test('theme Paper: every project story shows its link or says it is not online', async ({ page, isMobile }) => {
  await pickPaper(page, isMobile);
  const stories = preview(page).locator('.pp-story');
  await expect(stories.first()).toBeVisible();
  for (const story of await stories.all())
    await expect(story.locator(':scope > .pf-btn, :scope > .pp-offline')).toHaveCount(1);
});
