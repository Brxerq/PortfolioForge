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

test('theme Paper: a contents row picked by keyboard moves focus to the new lead headline', async ({
  page,
  isMobile
}) => {
  await pickPaper(page, isMobile);
  const row = preview(page).locator('.pp-contents button').first();
  const title = (await row.locator('.pp-contents-title').textContent())!;
  await row.focus();
  await page.keyboard.press('Enter');
  const headline = preview(page).locator('.pp-feature .pp-headline');
  await expect(headline).toHaveText(title);
  await expect(headline).toBeFocused();
});

test('theme Paper: the phone Contents sheet takes focus and closes on Escape', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'The Contents button shows on a phone only.');
  await pickPaper(page, isMobile);
  const button = preview(page).getByRole('button', { name: 'Contents' });
  await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(preview(page).getByRole('navigation', { name: 'Sections' }).getByRole('link').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(button).toBeFocused();
});
