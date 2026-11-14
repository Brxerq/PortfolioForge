import { expect, test } from '@playwright/test';
import { noSavedSite, open, preview } from './helpers';

test.beforeEach(async ({ page }) => {
  await noSavedSite(page);
});

// The nav shows one row of links and hides the rest; a hidden link that gets focus must show whole, with its ring.
for (const { name, nav } of [
  { name: 'Terminal', nav: '.term-nav' },
  { name: 'Midnight', nav: '.forge-nav' }
])
  test(`theme ${name}: a nav link on the hidden row shows whole when focused, and the nav goes back after`, async ({
    page,
    isMobile
  }) => {
    test.skip(isMobile, 'the nav shows on wide screens only');
    await open(page);
    await page.getByRole('complementary', { name: 'Sections' }).getByRole('button', { name: 'Design' }).click();
    await page.getByRole('radiogroup', { name: 'Theme' }).getByRole('radio', { name }).click();
    const frame = preview(page);
    const links = frame.locator(`${nav} a`);
    await expect(links.last()).toBeAttached();
    expect(await frame.locator('body').evaluate(() => window.innerWidth)).toBe(1280);
    // Where a link sits in the nav's box, with the 2 px ring and its 2 px gap around it, and in the window.
    const place = (i: 'first' | 'last') =>
      (i === 'first' ? links.first() : links.last()).evaluate((a) => {
        const box = a.parentElement!.getBoundingClientRect();
        const r = a.getBoundingClientRect();
        return {
          inBox:
            r.left - 4 >= box.left && r.right + 4 <= box.right && r.top - 4 >= box.top && r.bottom + 4 <= box.bottom,
          inWindow: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight
        };
      });
    // At 1280 px the demo's last link is on the hidden row.
    expect((await place('last')).inBox).toBe(false);
    await links.nth((await links.count()) - 2).focus();
    await page.keyboard.press('Tab');
    await expect(links.last()).toBeFocused();
    await expect(links.last()).toBeVisible();
    expect(await place('last')).toEqual({ inBox: true, inWindow: true });
    // Out of the nav: it is back on row 1.
    await page.keyboard.press('Tab');
    await expect(links.last()).not.toBeFocused();
    expect(await place('first')).toEqual({ inBox: true, inWindow: true });
    expect((await place('last')).inBox).toBe(false);
  });
