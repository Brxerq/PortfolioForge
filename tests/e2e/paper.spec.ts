import { expect, test, type Page } from '@playwright/test';
import { noSavedSite, open, preview, showPane } from './helpers';

test.beforeEach(async ({ page }) => {
  await noSavedSite(page);
});

async function pickPaper(page: Page, isMobile: boolean, opened = false) {
  if (!opened) await open(page);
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
    await expect(
      story.locator(':scope > :is(.pp-more, .pp-offline), :scope > .pp-story-words > :is(.pp-more, .pp-offline)')
    ).toHaveCount(1);
});

for (const language of ['en', 'ar'])
  test(`theme Paper: at 320 px every social link fits the page (${language})`, async ({ page, isMobile }) => {
    test.skip(!isMobile, 'The phone rule holds below 48rem.');
    await page.setViewportSize({ width: 320, height: 700 });
    await open(page);
    // Three long names on the first row.
    await showPane(page, isMobile, 'Edit');
    const types = page.getByRole('group', { name: 'Socials' }).locator('select');
    for (const [i, kind] of ['stackoverflow', 'researchgate', 'huggingface'].entries())
      await types.nth(i).selectOption(kind, { force: true });
    await pickPaper(page, isMobile, true);
    const site = preview(page);
    if (language === 'ar') {
      await showPane(page, isMobile, 'Sections');
      await page.getByRole('button', { name: 'Site', exact: true }).click();
      await page.getByRole('textbox', { name: /^Language/ }).fill('ar');
      await showPane(page, isMobile, 'Preview');
      await expect(site.locator('html')).toHaveAttribute('dir', 'rtl');
    }
    const links = site.locator('.pp-findme .pp-dotted a');
    await expect(links.first()).toBeAttached();
    await expect(site.locator('.pp-dotted').first()).toHaveCSS('display', 'grid');
    const outside = () =>
      site
        .locator('.pp-findme')
        .first()
        .evaluate((box) => {
          const r = box.getBoundingClientRect();
          const width = box.ownerDocument.documentElement.clientWidth;
          return [...box.querySelectorAll('.pp-dotted a')]
            .filter((a) => {
              const l = a.getBoundingClientRect();
              return l.left < Math.max(0, r.left) - 1 || l.right > Math.min(width, r.right) + 1;
            })
            .map((a) => a.textContent);
        });
    expect(await site.locator('html').evaluate((html) => html.clientWidth)).toBeLessThanOrEqual(320);
    await expect.poll(outside).toEqual([]);
  });
