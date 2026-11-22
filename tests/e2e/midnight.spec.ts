import fs from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { demo, noSavedSite, open, preview, showConfig, showPane } from './helpers';

test.beforeEach(async ({ page }) => {
  await noSavedSite(page);
});

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];
// The thumbnails are aria-hidden and inert; the main preview is audited in builder.spec.ts.
const axe = (page: Page) => new AxeBuilder({ page }).withTags(AXE_TAGS).exclude('.pf-theme-thumb iframe').analyze();
const card = (page: Page, label: string) => page.frameLocator(`iframe[title="${label}: small preview"]`);

async function openDesign(page: Page, isMobile: boolean) {
  await showPane(page, isMobile, 'Sections');
  await page.getByRole('complementary', { name: 'Sections' }).getByRole('button', { name: 'Design' }).click();
  await showPane(page, isMobile, 'Edit');
}

test('theme cards show the person’s own page; arrows only move, Enter picks Midnight and keeps the name', async ({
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
  const radio = (name: string) => group.getByRole('radio', { name, exact: true });
  await expect(group.getByRole('radio')).toHaveCount(5);
  await expect(radio('Classic')).toBeChecked();
  await expect(radio('Midnight')).not.toBeChecked();
  await expect(group.getByRole('radio', { name: 'Forge' })).toHaveCount(0);
  // The other themes' cards draw the person's own name in their theme; the current one is the preview itself.
  await expect(page.locator('iframe[title="Classic: small preview"]')).toHaveCount(0);
  for (const [label, id] of [
    ['Terminal', 'terminal'],
    ['Midnight', 'forge']
  ] as const) {
    await expect(card(page, label).getByRole('heading', { level: 1, name: 'Hassaan Test' })).toBeAttached();
    await expect(card(page, label).locator('html')).toHaveAttribute('data-theme', id);
  }

  // Arrow keys move between the cards without picking; leaving the group changes nothing.
  const html = preview(page).locator('html');
  const palette = await html.getAttribute('data-palette');
  await radio('Classic').focus();
  await page.keyboard.press('ArrowRight');
  await expect(radio('Terminal')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(radio('Midnight')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(radio('Paper')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(radio('Studio')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(radio('Classic')).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(radio('Studio')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(radio('Classic')).toBeChecked();
  await expect(html).toHaveAttribute('data-theme', 'classic');
  await expect(html).toHaveAttribute('data-palette', palette ?? '');
  // Shift+Tab back in lands on the picked theme; Enter on Midnight picks it.
  await page.keyboard.press('Shift+Tab');
  await expect(radio('Classic')).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(radio('Midnight')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(radio('Midnight')).toBeChecked();
  await expect(html).toHaveAttribute('data-theme', 'forge');
  await expect(card(page, 'Classic').locator('html')).toHaveAttribute('data-theme', 'classic');

  await expect(page.getByLabel('Midnight theme')).toHaveCount(0);
  await expect(page.getByRole('group', { name: 'Visitors can also switch to' })).toContainText('Classic theme');
  await showPane(page, isMobile, 'Preview');
  await expect(preview(page).getByRole('heading', { level: 1, name: 'Hassaan Test' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('one Undo steps back from a theme picked by keyboard', async ({ page, isMobile }) => {
  await open(page);
  await openDesign(page, isMobile);
  const group = page.getByRole('radiogroup', { name: 'Theme' });
  await group.getByRole('radio', { name: 'Classic', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Space');
  const html = preview(page).locator('html');
  await expect(html).toHaveAttribute('data-theme', 'forge');
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(html).toHaveAttribute('data-theme', 'classic');
  await expect(page.getByRole('button', { name: 'Undo' })).toBeDisabled();
});

for (const mode of ['light', 'dark'] as const) {
  test(`theme cards pass axe with builder colours ${mode}`, async ({ page, isMobile }) => {
    // Near the 30 s default alone (axe on a full builder); under load it went past it. Behaviour is unchanged.
    test.setTimeout(60_000);
    await page.emulateMedia({ colorScheme: mode });
    await open(page);
    await openDesign(page, isMobile);
    await expect(page.getByRole('radiogroup', { name: 'Theme' }).getByRole('radio')).toHaveCount(5);
    await expect(card(page, 'Midnight').getByRole('heading', { level: 1, name: 'Hassaan' })).toBeAttached();
    // The builder names the theme Midnight, here and in the visitor list.
    await expect(page.getByLabel('Midnight theme')).toBeAttached();
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
    expect((await axe(page)).violations).toEqual([]);
  });
}

test('a long name leaves the headline room beside it; the demo name keeps its one line', async ({ page, isMobile }) => {
  test.skip(isMobile, 'On a phone the headline sits under the name.');
  await open(page);
  await openDesign(page, isMobile);
  await page.getByRole('radiogroup', { name: 'Theme' }).getByRole('radio', { name: 'Midnight', exact: true }).click();
  const site = preview(page);
  await expect(site.locator('html')).toHaveAttribute('data-theme', 'forge');
  const measure = () =>
    site.locator('.forge-room').evaluate((room) => {
      const r = room.getBoundingClientRect();
      const head = room.querySelector('.forge-headline')!.getBoundingClientRect();
      const name = room.querySelector('.forge-nameplate')!;
      return {
        inside: head.left >= r.left - 1 && head.right <= r.right + 1,
        width: Math.round(head.width),
        // One line of the pixel name is about its font size tall.
        lines: Math.round(name.getBoundingClientRect().height / parseFloat(getComputedStyle(name).fontSize))
      };
    });
  await expect.poll(measure).toMatchObject({ inside: true, lines: 1 });
  await page
    .getByRole('complementary', { name: 'Sections' })
    .getByRole('button', { name: 'Profile', exact: true })
    .click();
  await page.getByLabel('Name').fill('Maximiliana Rosalind Featherstonehaugh');
  await expect(site.getByRole('heading', { level: 1, name: 'Maximiliana Rosalind Featherstonehaugh' })).toBeAttached();
  await expect.poll(async () => (await measure()).inside).toBe(true);
  expect((await measure()).width).toBeGreaterThanOrEqual(160);
});

test('theme card pictures stay inside their cards in a right-to-left builder', async ({ page, isMobile }) => {
  await open(page);
  await openDesign(page, isMobile);
  await expect(page.locator('.pf-theme-thumb iframe')).toHaveCount(4);
  await page.getByRole('combobox', { name: 'Builder language' }).selectOption('ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  const outside = () =>
    page.locator('.pf-theme-thumb iframe').evaluateAll(
      (frames) =>
        frames.filter((f) => {
          const r = f.getBoundingClientRect();
          const box = f.parentElement!.getBoundingClientRect();
          return r.width === 0 || r.left < box.left - 1 || r.right > box.right + 1;
        }).length
    );
  await expect.poll(outside).toBe(0);
});

async function pickMidnight(page: Page, isMobile: boolean) {
  await openDesign(page, isMobile);
  await page.getByRole('radiogroup', { name: 'Theme' }).getByRole('radio', { name: 'Midnight', exact: true }).click();
  await expect(preview(page).locator('html')).toHaveAttribute('data-theme', 'forge');
  await showPane(page, isMobile, 'Preview');
}

// The name's letters, and how far the name is from the picture (null without one).
const nameBox = (page: Page) =>
  preview(page)
    .locator('.forge-room')
    .evaluate((room) => {
      const r = room.getBoundingClientRect();
      const letters = [...room.querySelectorAll('.forge-word span')].map((s) => s.getBoundingClientRect());
      const plate = room.querySelector('.forge-nameplate')!.getBoundingClientRect();
      const pic = room.querySelector('.forge-avatar')?.getBoundingClientRect();
      const head = room.querySelector('.forge-headline')!;
      const h = head.getBoundingClientRect();
      return {
        // Zero when the preview pane is hidden: then nothing below was measured.
        width: Math.round(r.width),
        outside: letters.filter((l) => l.left < r.left - 1 || l.right > r.right + 1).length,
        gap: pic ? Math.round(plate.left - pic.right) : null,
        // Beside the name, the headline keeps its own margin clear of it.
        clear:
          plate.right <= h.left - parseFloat(getComputedStyle(head).marginInlineStart) + 1 || h.top >= plate.bottom - 1
      };
    });

// The shipped site has a CV; the e2e demo has none. The CV button must not widen the picture's column.
test('with a CV, the Midnight name sits by its picture and stays on a 320 px page', async ({ page, isMobile }) => {
  const config = JSON.parse(fs.readFileSync('apps/site/portfolio.config.json', 'utf8')) as { site: { cv?: unknown } };
  expect(config.site.cv).toBeTruthy();
  await page.route('**/api/site', (route) =>
    route.request().method() === 'GET' ? route.fulfill({ json: { config } }) : route.fallback()
  );
  if (isMobile) await page.setViewportSize({ width: 320, height: 700 });
  await open(page);
  await pickMidnight(page, isMobile);
  await expect(preview(page).locator('.forge-room .pf-cv')).toBeAttached();
  await expect.poll(async () => (await nameBox(page)).gap).toBeLessThan(40);
  expect(await nameBox(page)).toMatchObject({ outside: 0, clear: true });
});

test('a long word in the Midnight name breaks inside its column', async ({ page, isMobile }) => {
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page
    .getByRole('complementary', { name: 'Sections' })
    .getByRole('button', { name: 'Profile', exact: true })
    .click();
  await showPane(page, isMobile, 'Edit');
  await page.getByLabel('Name').fill('Maximiliana Rosalind Featherstonehaugh');
  await pickMidnight(page, isMobile);
  for (const width of isMobile ? [360, 320] : [1440, 800]) {
    await page.setViewportSize({ width, height: 800 });
    // Below the desktop layout the builder shows one pane at a time.
    const panels = page.getByRole('navigation', { name: 'Panels' });
    if (await panels.isVisible()) await panels.getByRole('button', { name: 'Preview' }).click();
    await expect(preview(page).locator('.forge-nameplate')).toBeVisible();
    await expect.poll(async () => (await nameBox(page)).outside, `${width}`).toBe(0);
    const box = await nameBox(page);
    expect(box.width, `${width}`).toBeGreaterThan(100);
    expect(box.clear, `${width}`).toBe(true);
  }
});

test('in the editorial hero a name with wide letters stays inside its column; the demo name keeps its size', async ({
  page,
  isMobile
}) => {
  test.skip(!isMobile, 'The name is tightest on a phone.');
  const show = async (name: string, width: number) => {
    await page.setViewportSize({ width, height: 800 });
    const config = demo();
    config.profile.name = name;
    config.sections.find((s) => s.kind === 'hero')!.variant = 'editorial';
    await showConfig(page, config, 'forge');
    await expect(page.locator('.forge-word').first()).toBeAttached();
  };
  const over = () =>
    page.evaluate(() => {
      const room = document.querySelector('.forge-room')!.getBoundingClientRect();
      return [...document.querySelectorAll('.forge-word')].filter(
        (w) => w.getBoundingClientRect().right > room.right + 1 || w.getBoundingClientRect().left < room.left - 1
      ).length;
    });
  for (const width of [360, 320])
    for (const name of ['Mommaker', 'Mwamba Wellingham']) {
      await show(name, width);
      await expect.poll(over, `${name} at ${width}`).toBe(0);
    }
  await show('Hassaan', 360);
  await expect(page.locator('.forge-room')).toHaveAttribute('style', /--len:\s*7\b/);
});
