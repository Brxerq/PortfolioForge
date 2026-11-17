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

// Classic's frame rails and each nav: the rails never run beside the top bar or the capsule, and the rail box sits under
// the top bar, outside the start rail, with the column and the rails on one centre. The desktop preview is 1280px wide.
test('the frame rails sit cleanly with every nav', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The rail shows from 80rem only.');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await page.getByRole('complementary', { name: 'Sections' }).getByRole('button', { name: 'Design' }).click();
  const frame = preview(page);
  const boxes = () =>
    frame.locator('html').evaluate(() => {
      window.scrollTo(0, 0);
      const box = (s: string) => {
        const e = document.querySelector(s);
        if (!e || getComputedStyle(e).display === 'none') return null;
        const { left, top, right, bottom } = e.getBoundingClientRect();
        return { left, top, right, bottom };
      };
      const rail = document.querySelector('.guide-rails:not(.guide-rails-top)')!;
      return {
        header: box('[data-classic] > header > div')!,
        column: box('main .site-frame')!,
        rails: box('.guide-rails:not(.guide-rails-top)')!,
        railsTop: box('.guide-rails-top'),
        hatchBesideBar: document.querySelector('.guide-rails-top')
          ? getComputedStyle(document.querySelector('.guide-rails-top')!, '::before').backgroundImage
          : 'none',
        hatch: parseFloat(getComputedStyle(rail, '::before').width),
        nav: box('.pf-float-nav'),
        // The section lines and separator bands are clipped to main: it must span the screen.
        main: box('main')!,
        width: document.documentElement.clientWidth
      };
    });
  const nav = page.getByLabel('Nav', { exact: true });

  // Top: beside the bar the rails are plain.
  let b = await boxes();
  expect(b.hatchBesideBar).toBe('none');

  // Capsule: the rails start under it.
  await nav.selectOption('pill');
  await expect(frame.locator('[data-classic]')).toHaveAttribute('data-nav', 'pill');
  await expect.poll(async () => (await boxes()).railsTop).toBeNull();
  b = await boxes();
  expect(b.rails.top).toBeGreaterThanOrEqual(b.header.bottom - 1);

  // Rail: one centre for the bar, the column and the rails; the box under the bar and clear of the start rail.
  await nav.selectOption('rail');
  await expect(frame.locator('[data-classic]')).toHaveAttribute('data-nav', 'rail');
  await expect.poll(async () => (await boxes()).nav).not.toBeNull();
  b = await boxes();
  expect(Math.abs(b.rails.left - b.column.left)).toBeLessThan(1);
  expect(Math.abs(b.header.left - b.column.left)).toBeLessThan(1);
  expect(b.nav!.top).toBeGreaterThanOrEqual(b.header.bottom);
  expect(b.nav!.right).toBeLessThan(b.rails.left - b.hatch);
  expect(b.nav!.left).toBeGreaterThanOrEqual(0);
  // The section lines and bands run edge to edge, as the top bar's band does.
  expect(b.main.left).toBeLessThanOrEqual(0);
  expect(b.main.right).toBeGreaterThanOrEqual(b.width);
});
