import { expect, test } from '@playwright/test';
import { noSavedSite, open, preview, showPane } from './helpers';

test.beforeEach(async ({ page }) => {
  await noSavedSite(page);
});

test('theme Studio: at 320 px the still strip wraps a long item, it is not cut', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Only a phone strip is narrower than an item.');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 700 });
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page.getByRole('complementary', { name: 'Sections' }).getByRole('button', { name: 'Design' }).click();
  await showPane(page, isMobile, 'Edit');
  await page.getByRole('radiogroup', { name: 'Theme' }).getByRole('radio', { name: 'Studio', exact: true }).click();
  const site = preview(page);
  await expect(site.locator('html')).toHaveAttribute('data-theme', 'studio');
  await showPane(page, isMobile, 'Preview');
  await expect(site.locator('.st-strip-track > li').first()).toBeAttached();
  const cut = () =>
    site.locator('.st-strip').evaluateAll((strips) =>
      strips.flatMap((strip) => {
        const s = strip.getBoundingClientRect();
        return [...strip.querySelectorAll('.st-strip-track > li')]
          .map((li) => li.getBoundingClientRect())
          .filter((r) => r.width > 0 && r.height > 0 && (r.left < s.left - 1 || r.right > s.right + 1))
          .map((r) => Math.round(r.width));
      })
    );
  await expect.poll(cut).toEqual([]);
});
