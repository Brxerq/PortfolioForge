import fs from 'node:fs';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { demoConfig } from '@portfolioforge/demo-data';
import { closeWizard, fakeSays, noSavedSite, open, preview, showPane } from './helpers';

// The builder starts from apps/site when it has no draft, and all tests share one scratch folder,
// so every test but the save test sees "no saved site" and starts from the demo.
test.beforeEach(async ({ page }, info) => {
  if (info.title.startsWith('save to site')) return;
  await noSavedSite(page);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`builder passes axe, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/');
    const wizard = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(wizard.violations).toEqual([]);
    await closeWizard(page);
    await expect(preview(page).locator('.pf-section').first()).toBeAttached();
    const shell = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(shell.violations).toEqual([]);
  });
}

// The builder's own switch overrides the device setting; check both forced modes too.
for (const mode of ['light', 'dark'] as const) {
  test(`builder passes axe with colours forced ${mode}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: mode === 'light' ? 'dark' : 'light' });
    await open(page);
    await page.getByRole('button', { name: `Builder colours: ${mode}` }).click();
    await expect(page.locator('html')).toHaveAttribute('data-mode', mode);
    // Buttons fade to the new colours; axe must not read them halfway.
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
    const shell = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(shell.violations).toEqual([]);
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-mode', mode);
  });
}

// Each ready-made look changes many parts at once; check that none of them breaks contrast or names.
for (const preset of ['Blueprint', 'Soft', 'Bold', 'Paper']) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`ready-made look ${preset} applies and passes axe, ${colorScheme}`, async ({ page, isMobile }) => {
      test.slow(); // Many parts and an axe run: close to the limit on a busy machine.
      await page.emulateMedia({ colorScheme });
      await open(page);
      await showPane(page, isMobile, 'Sections');
      await page.getByRole('complementary', { name: 'Sections' }).getByRole('button', { name: 'Design' }).click();
      await showPane(page, isMobile, 'Edit');
      await page.getByRole('group', { name: 'Ready-made looks' }).getByRole('button', { name: preset }).click();
      await expect(preview(page).locator('html')).not.toHaveAttribute('data-avatar', 'circle');
      // On a phone the preview is hidden while editing; axe must see it.
      await showPane(page, isMobile, 'Preview');
      await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
      const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(result.violations).toEqual([]);
    });
  }
}

// Each theme: picking it keeps the content, and every palette passes axe in light and dark (one test each:
// an axe run of the builder and its preview takes several seconds).
const THEMES: { name: string; id: string; palettes: [string, ...string[]] }[] = [
  { name: 'Terminal', id: 'terminal', palettes: ['Phosphor', 'Amber', 'Ice', 'Gruvbox', 'Dracula'] },
  { name: 'Midnight', id: 'forge', palettes: ['Ember', 'Cobalt', 'Verdigris', 'Gold', 'Silver', 'Bronze'] },
  { name: 'Paper', id: 'paper', palettes: ['Ivory', 'Newsprint', 'Bone', 'Kraft'] },
  { name: 'Studio', id: 'studio', palettes: ['Poster', 'Riso', 'Candy', 'Ink'] }
];
for (const { name, id, palettes } of THEMES)
  for (const palette of palettes)
    for (const colorScheme of ['light', 'dark'] as const) {
      test(`theme ${name} keeps the content and passes axe, ${palette} ${colorScheme}`, async ({ page, isMobile }) => {
        test.slow(); // Many parts and an axe run: close to the limit on a busy machine.
        const errors: string[] = [];
        page.on('pageerror', (e) => errors.push(e.message));
        await page.emulateMedia({ colorScheme });
        await open(page);
        await showPane(page, isMobile, 'Sections');
        await page.getByRole('complementary', { name: 'Sections' }).getByRole('button', { name: 'Design' }).click();
        await showPane(page, isMobile, 'Edit');
        await page.getByRole('radiogroup', { name: 'Theme' }).getByRole('radio', { name }).click();
        const html = preview(page).locator('html');
        await expect(html).toHaveAttribute('data-theme', id);
        await expect(html).toHaveAttribute('data-palette', palettes[0].toLowerCase());
        // Studio and Paper have their reference look as a ready-made look (lib/presets.ts); the others have none.
        await expect(page.getByRole('group', { name: 'Ready-made looks' })).toHaveCount(
          ['studio', 'paper'].includes(id) ? 1 : 0
        );
        await page.getByLabel('Mode').selectOption(colorScheme);
        await page.getByRole('button', { name: palette, exact: true }).click();
        await expect(html).toHaveAttribute('data-palette', palette.toLowerCase());
        await showPane(page, isMobile, 'Preview');
        await expect(preview(page).getByRole('heading', { level: 1, name: 'Hassaan' })).toBeVisible();
        await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
        // The theme card thumbnails are aria-hidden and inert; the preview itself is audited here.
        const result = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .exclude('.pf-theme-thumb iframe')
          .analyze();
        expect(result.violations).toEqual([]);
        expect(errors).toEqual([]);
      });
    }

test('Undo steps back from Terminal through the palette and the mode to Classic', async ({ page, isMobile }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page.getByRole('complementary', { name: 'Sections' }).getByRole('button', { name: 'Design' }).click();
  await showPane(page, isMobile, 'Edit');
  await page.getByRole('radiogroup', { name: 'Theme' }).getByRole('radio', { name: 'Terminal' }).click();
  const html = preview(page).locator('html');
  await expect(html).toHaveAttribute('data-theme', 'terminal');
  await page.getByLabel('Mode').selectOption('light');
  await page.getByRole('button', { name: 'Amber', exact: true }).click();
  await expect(html).toHaveAttribute('data-palette', 'amber');
  // Three edits with different controls: three steps back.
  const undo = page.getByRole('button', { name: 'Undo' });
  await undo.click();
  await expect(html).toHaveAttribute('data-palette', 'phosphor');
  await expect(html).toHaveAttribute('data-mode', 'light');
  await undo.click();
  await expect(html).toHaveAttribute('data-mode', 'dark');
  await expect(html).toHaveAttribute('data-theme', 'terminal');
  await undo.click();
  await expect(html).toHaveAttribute('data-theme', 'classic');
  await showPane(page, isMobile, 'Preview');
  await expect(preview(page).getByRole('heading', { level: 1, name: 'Hassaan' })).toBeAttached();
  expect(errors).toEqual([]);
});

test('a part picked in the preview shows in the top bar with Edit and Design', async ({ page, isMobile }) => {
  // Passes alone; under load the preview's first click and Escape went past the 30 s default. Behaviour is unchanged.
  test.setTimeout(60_000);
  await open(page);
  await showPane(page, isMobile, 'Preview');
  await preview(page).locator('#main .pf-btn').first().click();
  const bar = page.getByRole('group', { name: 'Selected: Hero · Buttons' });
  await expect(bar.getByRole('button', { name: 'Edit', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('region', { name: 'Editor' }).getByRole('heading', { name: 'Hero' })).toBeAttached();
  await bar.getByRole('button', { name: 'Design all buttons' }).click();
  await expect(bar.getByRole('button', { name: 'Design all buttons' })).toHaveAttribute('aria-pressed', 'true');
  // The Buttons options get focus, so they are in view.
  await expect(page.getByRole('group', { name: 'Buttons' }).getByRole('button', { name: 'Classic' })).toBeFocused();
  await bar.getByRole('button', { name: 'Edit', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Editor' }).getByRole('heading', { name: 'Hero' })).toBeAttached();
  await bar.getByRole('button', { name: 'Edit with AI' }).click();
  await expect(page.getByRole('group', { name: 'Edit with AI' })).toBeVisible();
  await expect(bar.getByRole('button', { name: 'Edit', exact: true })).toHaveAttribute('aria-pressed', 'false');
  // The bar and the open Edit with AI form pass axe.
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
  const withBar = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(withBar.violations).toEqual([]);
  if (isMobile) return;
  // Right-click: the same two actions in a menu, by keyboard too.
  await preview(page).locator("#main [data-slot='tag']").first().click({ button: 'right' });
  const menu = page.getByRole('menu');
  await expect(menu.getByRole('menuitem', { name: 'Edit', exact: true })).toBeFocused();
  const withMenu = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(withMenu.violations).toEqual([]);
  await page.keyboard.press('ArrowDown');
  await expect(menu.getByRole('menuitem', { name: 'Edit with AI' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(menu.getByRole('menuitem', { name: 'Design all tags' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);
  // Escape gives focus back to where it was (the preview), not to the page.
  expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe('BODY');
  await preview(page).locator("#main [data-slot='tag']").first().click({ button: 'right' });
  await menu.getByRole('menuitem', { name: 'Design all tags' }).click();
  await expect(page.getByRole('group', { name: 'Tags' }).getByRole('button', { name: 'Mono' })).toBeFocused();
});

test('Up on a list item keeps focus and the open item with the item that moved', async ({ page, isMobile }) => {
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page
    .getByRole('complementary', { name: 'Sections' })
    .getByRole('button', { name: 'Experience', exact: true })
    .click();
  await showPane(page, isMobile, 'Edit');
  const item = page.locator('details', { has: page.locator('summary', { hasText: 'Globex Works' }) });
  await item.locator(':scope > summary').click();
  const up = page.getByRole('button', { name: 'Move Globex Works up' });
  await up.focus();
  await page.keyboard.press('Enter');
  await expect(up).toBeFocused();
  await expect(item).toHaveAttribute('open', '');
  // At the top, Up is off: focus goes to the item's Down.
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Move Globex Works down' })).toBeFocused();
});

test('a Day/Night pick in the preview stays through other design edits', async ({ page, isMobile }) => {
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page.getByRole('complementary', { name: 'Sections' }).getByRole('button', { name: 'Design' }).click();
  await showPane(page, isMobile, 'Edit');
  await page.getByLabel('Mode').selectOption('light');
  const html = preview(page).locator('html');
  await expect(html).toHaveAttribute('data-mode', 'light');
  await showPane(page, isMobile, 'Preview');
  await preview(page).getByRole('button', { name: 'Switch to dark mode' }).first().click();
  await expect(html).toHaveAttribute('data-mode', 'dark');
  await showPane(page, isMobile, 'Edit');
  await page.getByRole('group', { name: 'Buttons' }).getByRole('button', { name: 'Solid' }).click();
  await expect(html).toHaveAttribute('data-button', 'solid');
  await expect(html).toHaveAttribute('data-mode', 'dark');
  // A Mode change in Design still wins over the visitor's pick.
  await page.getByLabel('Mode').selectOption('dark');
  await page.getByLabel('Mode').selectOption('light');
  await expect(html).toHaveAttribute('data-mode', 'light');
  await expect(html).not.toHaveClass(/\bdark\b/);
});

test('a visitor can switch to another theme and back by keyboard, and the content stays', async ({
  page,
  isMobile
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page.getByRole('complementary', { name: 'Sections' }).getByRole('button', { name: 'Design' }).click();
  await showPane(page, isMobile, 'Edit');
  const html = preview(page).locator('html');
  const themeSwitch = preview(page).getByRole('button', { name: /: switch to this theme$/ });
  const h1 = preview(page).getByRole('heading', { level: 1, name: 'Hassaan' });
  // No switch until the owner offers another theme.
  await expect(themeSwitch).toHaveCount(0);
  await page.getByRole('group', { name: 'Visitors can also switch to' }).getByLabel('Terminal theme').check();
  await showPane(page, isMobile, 'Preview');
  await expect(themeSwitch).toHaveAccessibleName('Terminal: switch to this theme');
  await themeSwitch.focus();
  await page.keyboard.press('Enter');
  await expect(html).toHaveAttribute('data-theme', 'terminal');
  await expect(html).toHaveAttribute('data-palette', 'phosphor');
  await expect(preview(page).locator('[data-terminal]')).toBeVisible();
  await expect(h1).toBeVisible();
  // The whole shell was swapped: the new shell's switch has the focus and names the way back.
  await expect(themeSwitch).toBeFocused({ timeout: 15_000 });
  await expect(themeSwitch).toHaveAccessibleName('Classic: switch to this theme');
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(result.violations).toEqual([]);
  await page.keyboard.press('Enter');
  await expect(html).toHaveAttribute('data-theme', 'classic');
  await expect(preview(page).locator('[data-terminal]')).toHaveCount(0);
  await expect(themeSwitch).toBeFocused({ timeout: 15_000 });
  await expect(h1).toBeVisible();
  // A visitor's theme pick in the preview stays through another design edit.
  await page.keyboard.press('Enter');
  await expect(html).toHaveAttribute('data-theme', 'terminal');
  await showPane(page, isMobile, 'Edit');
  await page.getByRole('group', { name: 'Buttons' }).getByRole('button', { name: 'Solid' }).click();
  await expect(html).toHaveAttribute('data-button', 'solid');
  await expect(html).toHaveAttribute('data-theme', 'terminal');
  // The Terminal shell stays too (on a phone the Edit pane hides the preview, so only check it is there).
  await expect(preview(page).locator('[data-terminal]')).toHaveCount(1);
  expect(errors).toEqual([]);
});

for (const theme of ['Classic', 'Terminal', 'Midnight', 'Paper', 'Studio']) {
  test(`theme ${theme}: a design change outlines the parts it changes and scrolls to them`, async ({
    page,
    isMobile
  }) => {
    test.skip(isMobile, 'On a phone the Edit pane covers the preview.');
    await open(page);
    await page.getByRole('complementary', { name: 'Sections' }).getByRole('button', { name: 'Design' }).click();
    await page.getByRole('radiogroup', { name: 'Theme' }).getByRole('radio', { name: theme, exact: true }).click();
    const marks = preview(page).locator('[data-pf-changed]');
    // The avatar sits at the top: scroll the preview to the bottom, and the change brings it back into view.
    await preview(page)
      .locator('html')
      .evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    // Any shape but the theme's own: a click on the picked one changes nothing.
    await page.getByRole('group', { name: 'Avatar shape' }).locator('button[aria-pressed="false"]').first().click();
    await expect(preview(page).locator('#main .pf-avatar[data-pf-changed]').first()).toBeInViewport();
    await expect(marks).toHaveCount(0, { timeout: 5000 });
    await page.getByRole('group', { name: 'Buttons' }).getByRole('button', { name: 'Outline' }).click();
    await expect(preview(page).locator('.pf-btn[data-pf-changed]').first()).toBeAttached();
    await expect(marks).toHaveCount(0, { timeout: 5000 });
    // A change to the whole page outlines nothing.
    await page.getByRole('group', { name: 'Moving background' }).getByRole('button', { name: 'Stars' }).click();
    await expect(preview(page).locator('html')).toHaveAttribute('data-canvas', 'stars');
    await expect(marks).toHaveCount(0);
  });
}

for (const theme of ['Classic', 'Terminal', 'Midnight', 'Paper', 'Studio']) {
  test(`theme ${theme}: own part colours reach their parts and keep text readable`, async ({ page, isMobile }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await open(page);
    await showPane(page, isMobile, 'Sections');
    await page.getByRole('complementary', { name: 'Sections' }).getByRole('button', { name: 'Design' }).click();
    await showPane(page, isMobile, 'Edit');
    await page.getByRole('radiogroup', { name: 'Theme' }).getByRole('radio', { name: theme, exact: true }).click();
    // A solid ring draws in every theme (a spinning one only in Classic's top bar).
    await page.getByRole('group', { name: 'Avatar ring' }).getByRole('button', { name: 'Solid' }).click();
    // A hard pick: pure yellow is unreadable on a light page and must be moved.
    // Studio draws no tags (its parts leave the tag out): skills and tags are plain lines there.
    const tags = theme !== 'Studio';
    for (const part of ['avatar ring', 'buttons', ...(tags ? ['tags'] : []), 'section titles']) {
      await page.getByLabel(`${part[0]!.toUpperCase()}${part.slice(1)}: own colour`, { exact: true }).check();
      await page.getByLabel(`${part[0]!.toUpperCase()}${part.slice(1)}: colour`, { exact: true }).fill('#ffff00');
    }
    await page.getByLabel('Mode').selectOption('light');
    await showPane(page, isMobile, 'Preview');
    // The ramp's middle step is the pick itself, on the part only.
    const step = (sel: string) =>
      preview(page)
        .locator(sel)
        .first()
        .evaluate((el) => getComputedStyle(el).getPropertyValue('--colors-accent-500').trim());
    expect(await step('#main .pf-btn')).toBe('#ffff00');
    if (tags) expect(await step("[data-slot='tag']")).toBe('#ffff00');
    expect(await step('#main')).not.toBe('#ffff00');
    // The ring takes the colour; the picture inside keeps the page's own.
    expect(await step('#main .pf-avatar')).toBe('#ffff00');
    expect(await step('#main .pf-avatar > *')).not.toBe('#ffff00');
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(result.violations).toEqual([]);
  });
}

// A picture per theme of the hero, experience, projects and skills, for a person to look at: saved under
// test-results, not compared and not committed.
for (const { name, id } of [{ name: 'Classic', id: 'classic' }, ...THEMES]) {
  test(`theme ${name}: a picture of the hero, experience, projects and skills`, async ({
    page,
    isMobile
  }, testInfo) => {
    test.skip(isMobile, 'One picture per theme, at desktop width.');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    // A tall window makes a tall preview, so the four sections fit in one picture.
    await page.setViewportSize({ width: 1440, height: 4000 });
    await open(page);
    await page.getByRole('complementary', { name: 'Sections' }).getByRole('button', { name: 'Design' }).click();
    await page.getByRole('radiogroup', { name: 'Theme' }).getByRole('radio', { name, exact: true }).click();
    await expect(preview(page).locator('html')).toHaveAttribute('data-theme', id);
    await preview(page)
      .locator('html')
      .evaluate(() => {
        for (const s of document.querySelectorAll<HTMLElement>('section.pf-section'))
          if (!['hero', 'experience', 'projects', 'skills'].includes(s.dataset.kind ?? '')) s.style.display = 'none';
        window.scrollTo(0, 0);
      });
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
    await page.locator('iframe.pf-frame').screenshot({ path: testInfo.outputPath(`${id}.png`) });
  });
}

test('own colours, moving background and cursor effect reach the preview and still save', async ({
  page,
  isMobile
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page.getByRole('complementary', { name: 'Sections' }).getByRole('button', { name: 'Design' }).click();
  await showPane(page, isMobile, 'Edit');
  await page.getByLabel('Own colours', { exact: true }).check();
  await page.getByLabel('Accent', { exact: true }).fill('#22c55e');
  await page.getByRole('group', { name: 'Moving background' }).getByRole('button', { name: 'Stars' }).click();
  await page.getByRole('group', { name: 'Cursor effect' }).getByRole('button', { name: 'Spotlight' }).click();
  const html = preview(page).locator('html');
  await expect(html).toHaveAttribute('data-palette', 'custom');
  await expect(html).toHaveAttribute('data-canvas', 'stars');
  await expect(html).toHaveAttribute('data-pointer', 'spotlight');
  await expect(page.getByText('Not saved: fix the problems')).toHaveCount(0);
  // A picked colour reaches the moving background: the canvas draws pure red stars.
  await showPane(page, isMobile, 'Edit');
  await page.getByLabel('Moving background: own colour', { exact: true }).check();
  await page.getByLabel('Moving background: colour', { exact: true }).fill('#ff0000');
  const red = () =>
    preview(page)
      .locator('canvas[class*="-z-10"]')
      .evaluate((c: HTMLCanvasElement) => {
        const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
        for (let i = 0; i < d.length; i += 4)
          if (d[i + 3]! > 0 && d[i]! > 0 && d[i + 1] === 0 && d[i + 2] === 0) return true;
        return false;
      });
  await expect.poll(red).toBe(true);
  await expect(page.getByText('Not saved: fix the problems')).toHaveCount(0);
});

test('no part of the builder is wider than its pane', async ({ page, isMobile }) => {
  test.slow(); // Many parts and an axe run: close to the limit on a busy machine.
  test.skip(isMobile, 'Desktop widths only.');
  await open(page);
  await page.getByLabel('Add a section').selectOption({ label: 'Custom section' });
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  const steps = page.getByRole('complementary', { name: 'Sections' }).locator('button.pf-step');
  for (const width of [1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    for (let i = 0; i < (await steps.count()); i++) {
      await steps.nth(i).click();
      // Polled: right after a click the pane can be mid-render for a frame.
      const measure = () =>
        page.evaluate(() => {
          const pane = document.querySelector('.pf-inspector')!;
          const doc = document.documentElement;
          // Also catch content clipped by an inner box: no visible child may end past the pane's right edge.
          const right = pane.getBoundingClientRect().right + 1;
          const past = [...pane.querySelectorAll('*')].filter((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 1 && r.right > right;
          }).length;
          return { doc: doc.scrollWidth - doc.clientWidth, pane: pane.scrollWidth - pane.clientWidth, past };
        });
      await expect.poll(measure, { message: `width ${width}, step ${i}` }).toEqual({ doc: 0, pane: 0, past: 0 });
    }
  }
});

/** A browser may hand over "out of view, then in view" in one call, for example after a covered pane. */
const staleEntryFirst = (page: Page) =>
  page.addInitScript(() => {
    const Native = window.IntersectionObserver;
    window.IntersectionObserver = class extends Native {
      constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
        super((entries, observer) => {
          const e = entries[0]!;
          const stale = {
            target: e.target,
            time: e.time,
            rootBounds: e.rootBounds,
            boundingClientRect: e.boundingClientRect,
            intersectionRect: e.intersectionRect,
            intersectionRatio: 0,
            isIntersecting: false
          } as IntersectionObserverEntry;
          callback([stale, ...entries], observer);
        }, options);
      }
    };
  });

test('the hero picture shows when its observer is handed a stale entry before the current one', async ({ page }) => {
  await staleEntryFirst(page);
  await open(page);
  await expect(preview(page).locator('section[data-kind="hero"] img[draggable="false"]')).toHaveClass(/opacity-100/, {
    timeout: 5000
  });
});

test('a hero scene moves when its observer is handed a stale entry before the current one', async ({
  page,
  isMobile
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await staleEntryFirst(page);
  await open(page);
  const hero = preview(page).locator('section[data-kind="hero"]');
  await hero.click();
  await page.getByRole('combobox', { name: 'Scene', exact: true }).selectOption('builtin:pixel-scene-rainy-city');
  await showPane(page, isMobile, 'Preview');
  await expect(hero.locator('.pf-scene-motion')).toHaveAttribute('data-active', 'true');
});

test('click the hero, edit it live, and keep it after reload', async ({ page, isMobile }) => {
  await open(page);
  await preview(page).locator('section[data-kind="hero"]').click();
  await expect(page.getByRole('heading', { level: 2, name: 'Hero' })).toBeVisible();
  await page.getByRole('group', { name: 'Button 1' }).getByLabel('Label').fill('View projects');
  // Role queries skip hidden content, and on a phone the preview hides while editing.
  await showPane(page, isMobile, 'Preview');
  await expect(preview(page).getByRole('link', { name: 'View projects' })).toBeAttached();
  await expect(page.getByRole('status')).toHaveText('Saved');

  await page.reload();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(preview(page).getByRole('link', { name: 'View projects' })).toBeAttached();
  await showPane(page, isMobile, 'Edit');
  await expect(page.getByLabel('Name')).toHaveValue('Hassaan');
});

test('an invalid edit is shown, not saved, and can be undone', async ({ page, isMobile }) => {
  await open(page);
  await showPane(page, isMobile, 'Edit');
  const name = page.getByLabel('Name');
  await name.fill('');
  await expect(page.getByRole('status')).toHaveText('Not saved: fix the problems');
  await expect(name).toHaveAttribute('aria-invalid', 'true');
  // The preview keeps the last valid page.
  await showPane(page, isMobile, 'Preview');
  await expect(preview(page).getByRole('heading', { level: 1, name: 'Hassaan' })).toBeAttached();
  await page.getByRole('button', { name: 'Undo' }).click();
  await showPane(page, isMobile, 'Edit');
  await expect(name).toHaveValue('Hassaan');
  await expect(page.getByRole('status')).toHaveText('Saved');
});

test('every section has a form: edit a job in the list', async ({ page, isMobile }) => {
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page
    .getByRole('complementary', { name: 'Sections' })
    .getByRole('button', { name: 'Experience', exact: true })
    .click();
  await expect(page.getByRole('heading', { level: 2, name: 'Experience' })).toBeVisible();
  const jobs = page.getByRole('group', { name: 'Items' });
  await jobs.locator('summary').first().click();
  await jobs.getByLabel('Company').first().fill('Zeta Works');
  await showPane(page, isMobile, 'Preview');
  await expect(preview(page).getByText('Zeta Works').first()).toBeAttached();
  await expect(page.getByRole('status')).toHaveText('Saved');
});

test('a job picked in the preview opens its fields, with its bullet points as boxes', async ({ page, isMobile }) => {
  const experience = demoConfig.sections.find((s) => s.kind === 'experience')!;
  await open(page);
  await showPane(page, isMobile, 'Preview');
  await preview(page)
    .locator(`#${experience.id} [data-pf-item="0"]`)
    .first()
    .click({ position: { x: 4, y: 4 } });
  await showPane(page, isMobile, 'Edit');
  const job = page.getByRole('group', { name: 'Items' }).locator('details.pf-item').first();
  await expect(job).toHaveAttribute('open', '');
  // The job's positions start open, and each bullet point is a box to type in, with no extra click.
  const bullets = job.getByRole('group', { name: 'Bullet points' }).first();
  await bullets.getByLabel('Bullet points 1').fill('Led the web team.');
  await expect(bullets.getByLabel('Bullet points 1')).toHaveValue('Led the web team.');
  await expect(page.getByRole('status')).toHaveText('Saved');
});

test('drag a section to a new place', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones use the arrow buttons.');
  await open(page);
  const list = page.locator('.pf-section-list li');
  const firstText = await list.first().textContent();
  await list.first().dragTo(list.nth(3));
  await expect(list.nth(3)).toHaveText(firstText!);
  await expect(preview(page).locator('section.pf-section').nth(3)).toHaveAttribute('data-kind', 'hero');
});

test('add a section, remove it, and turn on grid lines', async ({ page, isMobile }) => {
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page.getByLabel('Add a section').selectOption({ label: 'Experience' });
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await showPane(page, isMobile, 'Preview');
  await expect(preview(page).locator('section#experience-2')).toBeAttached();
  await showPane(page, isMobile, 'Edit');
  await page.getByRole('button', { name: 'Remove section' }).click();
  await expect(preview(page).locator('section#experience-2')).toHaveCount(0);

  await showPane(page, isMobile, 'Sections');
  await page.getByRole('button', { name: 'Design', exact: true }).click();
  await page.getByRole('group', { name: 'Grid lines' }).getByRole('button', { name: 'Lines', exact: true }).click();
  await expect(preview(page).locator('.pf-grid-lines')).toBeAttached();
  await expect(page.getByRole('status')).toHaveText('Saved');
});

test('a panoramic scene picked as the avatar shows in the preview at once', async ({ page, isMobile }) => {
  await open(page);
  const avatar = preview(page).locator('.pf-avatar img');
  // A scene is shown from its file: a copy of the inline SVG is an image, and an image cannot load one.
  await expect(avatar).toHaveAttribute('src', '/scenes/pixel-scene-alpine-lake.webp');
  await showPane(page, isMobile, 'Edit');
  await page
    .locator('label', { hasText: /^Avatar/ })
    .locator('select')
    .selectOption('builtin:scene-winter-cabin');
  await showPane(page, isMobile, 'Preview');
  await expect(avatar).toHaveAttribute('src', '/scenes/scene-winter-cabin.webp');
  await expect.poll(() => avatar.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(1440);
});

test('Download SVG saves the picked built-in picture and the Midnight name plate as files', async ({
  page,
  isMobile
}) => {
  await open(page);
  await showPane(page, isMobile, 'Edit');
  // Several picture fields can show the same built-in: this is the avatar's.
  const avatar = page.locator('.pf-picture').filter({ has: page.locator('label', { hasText: /^Avatar/ }) });
  await avatar.locator('select').selectOption('builtin:scene-winter-cabin');
  const saved = async (button: ReturnType<Page['getByRole']>) => {
    const [download] = await Promise.all([page.waitForEvent('download'), button.click()]);
    return { name: download.suggestedFilename(), text: fs.readFileSync(await download.path(), 'utf8') };
  };
  const picture = await saved(avatar.getByRole('button', { name: 'Download SVG: Winter cabin' }));
  expect(picture.name).toBe('scene-winter-cabin.svg');
  expect(picture.text).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 1440 480"/);
  expect(picture.text).toContain('data:image/webp;base64,');
  expect(picture.text).not.toContain('var(');

  await showPane(page, isMobile, 'Sections');
  await page.getByRole('complementary', { name: 'Sections' }).getByRole('button', { name: 'Design' }).click();
  await showPane(page, isMobile, 'Edit');
  await expect(page.getByRole('button', { name: 'Download SVG: name plate' })).toHaveCount(0);
  await page.getByRole('radiogroup', { name: 'Theme' }).getByRole('radio', { name: 'Midnight' }).click();
  const plate = await saved(page.getByRole('button', { name: 'Download SVG: name plate' }));
  expect(plate.name).toBe('name-plate.svg');
  expect(plate.text).toMatch(/^<svg /);
  expect(plate.text).toContain('<title>Hassaan</title>');
});

test('duplicate a section: the copy goes just below and Undo removes it', async ({ page, isMobile }) => {
  await open(page);
  await preview(page).locator('section#experience').click();
  await showPane(page, isMobile, 'Edit');
  await page.getByRole('button', { name: 'Duplicate section' }).click();
  await showPane(page, isMobile, 'Preview');
  const ids = () =>
    preview(page)
      .locator('main section[id]')
      .evaluateAll((s) => s.map((x) => x.id));
  await expect
    .poll(async () => (await ids()).slice((await ids()).indexOf('experience'), (await ids()).indexOf('experience') + 2))
    .toEqual(['experience', 'experience-2']);
  await showPane(page, isMobile, 'Edit');
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(preview(page).locator('section#experience-2')).toHaveCount(0);
});

test('hide a section from the list', async ({ page, isMobile }) => {
  await open(page);
  await showPane(page, isMobile, 'Sections');
  const show = page.getByRole('checkbox', { name: 'Show Hero' });
  // Large enough for a finger on a phone (WCAG 2.5.8: 24 px).
  if (isMobile) expect((await show.boundingBox())!.height).toBeGreaterThanOrEqual(24);
  await show.uncheck();
  await expect(preview(page).locator('section[data-kind="hero"]')).toHaveCount(0);
  await page.keyboard.press('Control+Z');
  await expect(preview(page).locator('section[data-kind="hero"]')).toHaveCount(1);
});

const FIXTURE = path.resolve('test-results', 'site-fixture');

test('save to site writes a checked config and load reads it back', async ({ page, request, isMobile }, info) => {
  // One scratch folder is shared, so only one project may write to it.
  test.skip(info.project.name !== 'builder-desktop', 'shares one scratch folder');
  fs.rmSync(FIXTURE, { recursive: true, force: true });
  // The real apps/site holds a config, so a 200 here would mean the server aims at the wrong folder.
  expect((await request.get('/api/site')).status()).toBe(404);
  // Other pages cannot write: no Origin, no write.
  expect((await request.put('/api/site', { data: {} })).status()).toBe(403);

  await open(page);
  await showPane(page, isMobile, 'Edit');
  await page.getByLabel('Name').fill('Hassaan Test');
  await expect(page.getByRole('status')).toHaveText('Saved');
  await page.getByRole('button', { name: 'Save to site' }).click();
  await expect(page.getByRole('status')).toHaveText('Saved');
  await expect.poll(() => fs.existsSync(path.join(FIXTURE, 'portfolio.config.json'))).toBe(true);
  expect(fs.readFileSync(path.join(FIXTURE, 'portfolio.config.json'), 'utf8')).toContain('"Hassaan Test"');

  await page.getByLabel('Name').fill('Changed again');
  await page.getByRole('button', { name: 'Load from site' }).click();
  await expect(page.getByLabel('Name')).toHaveValue('Hassaan Test');
  await page.getByRole('button', { name: 'Dismiss' }).click();
  await expect(page.getByRole('button', { name: 'Dismiss' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByLabel('Name')).toHaveValue('Changed again');

  // Upload an avatar. The page needs alt text before it can save.
  const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  await page.getByLabel('Upload a picture').setInputFiles({
    name: 'me.png',
    mimeType: 'image/png',
    buffer: Buffer.from(PNG, 'base64')
  });
  // Skip the crop step: the whole picture goes.
  await page.getByRole('dialog', { name: 'Crop the picture' }).getByRole('button', { name: 'Skip' }).click();
  const alt = page.getByLabel('Alt text');
  await expect(alt).toBeFocused();
  await expect(page.getByRole('status')).toHaveText('Not saved: fix the problems');
  await expect(alt).toHaveAttribute('aria-invalid', 'true');
  await alt.fill('A red dot');
  await expect(page.getByRole('status')).toHaveText('Saved');
  await page.getByRole('button', { name: 'Save to site' }).click();
  const uploads = path.join(FIXTURE, 'public', 'uploads');
  await expect.poll(() => (fs.existsSync(uploads) ? fs.readdirSync(uploads).length : 0)).toBe(1);
  const file = fs.readdirSync(uploads)[0]!;
  expect(file).toMatch(/^[a-f0-9]{16}\.webp$/);
  const saved = () => fs.readFileSync(path.join(FIXTURE, 'portfolio.config.json'), 'utf8');
  await expect.poll(saved).toContain(`uploads/${file}`);
  // The builder serves the upload with a type decided from its bytes.
  // The server may have closed this context's idle connection since the calls at the top of the test.
  const served = await request.get(`/uploads/${file}`, { maxRetries: 2 });
  expect(served.headers()['content-type']).toBe('image/webp');
  expect((await request.get('/uploads/not-a-real-name.webp')).status()).toBe(404);

  // A GIF is stored byte for byte, so an animated one keeps moving.
  const GIF = Buffer.from('R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==', 'base64');
  await page.getByLabel('Upload a picture').setInputFiles({ name: 'move.gif', mimeType: 'image/gif', buffer: GIF });
  // The new picture's empty alt field takes the focus once it is there.
  await expect(page.getByLabel('Alt text')).toHaveValue('');
  await expect(page.getByLabel('Alt text')).toBeFocused();
  await page.getByLabel('Alt text').fill('A moving dot');
  await expect(page.getByRole('status')).toHaveText('Saved');
  await page.getByRole('button', { name: 'Save to site' }).click();
  await expect.poll(() => fs.readdirSync(uploads).find((f) => f.endsWith('.gif')) ?? '').toMatch(/\.gif$/);
  const gif = fs.readdirSync(uploads).find((f) => f.endsWith('.gif'))!;
  expect(fs.readFileSync(path.join(uploads, gif)).equals(GIF)).toBe(true);
  expect((await request.get(`/uploads/${gif}`)).headers()['content-type']).toBe('image/gif');
  // The button is off while a save runs; wait so the next click counts.
  await expect(page.getByRole('button', { name: 'Save to site' })).toBeEnabled();

  // A picture the page stops using does not stay in the folder.
  await page.getByLabel('Avatar').selectOption('');
  await page.getByRole('button', { name: 'Save to site' }).click();
  await expect.poll(saved).not.toContain('uploads/');
  await expect.poll(() => fs.readdirSync(uploads).length).toBe(0);

  // A browser with no draft starts from the saved site, so a first Save cannot overwrite it with the demo.
  await page.evaluate(() => (localStorage.clear(), sessionStorage.clear()));
  await page.reload();
  await showPane(page, isMobile, 'Edit');
  await expect(page.getByLabel('Name')).toHaveValue('Changed again');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('font and width change the page, and the Site step and social links are editable', async ({ page, isMobile }) => {
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page.getByRole('button', { name: 'Design', exact: true }).click();
  await page.getByLabel('Font').selectOption('serif');
  await expect(preview(page).locator('html')).toHaveAttribute('data-fonts', 'serif');
  await page.getByLabel('Page width').selectOption('wide');
  await expect
    .poll(() =>
      preview(page)
        .locator('html')
        .evaluate((h) => getComputedStyle(h).getPropertyValue('--content-width'))
    )
    .toBe('64rem');

  await showPane(page, isMobile, 'Sections');
  await page.getByRole('button', { name: 'Site', exact: true }).click();
  await page.getByLabel('Title').first().fill('My new site');
  // The Site step has status lines of its own (Make with AI): the save line is the top bar's.
  await expect(page.getByRole('banner').getByRole('status')).toHaveText('Saved');
  // The site icon must be a file, so built-in pictures are not offered.
  await expect(page.getByLabel('Favicon').getByRole('option', { name: 'Pixel dev' })).toHaveCount(0);

  await showPane(page, isMobile, 'Sections');
  await page.getByRole('button', { name: 'Social links' }).first().click();
  await expect(page.getByRole('button', { name: /Add to socials/i })).toBeVisible();

  await showPane(page, isMobile, 'Sections');
  await page.getByLabel('Add a section').selectOption({ label: 'Custom section' });
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await showPane(page, isMobile, 'Preview');
  await expect(preview(page).locator('section#custom')).toBeAttached();
  await expect(preview(page).getByText('Write your own text here.')).toBeAttached();
});

test('an unset optional choice shows None, not the first option', async ({ page, isMobile }) => {
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page.getByLabel('Add a section').selectOption({ label: 'Services' });
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await showPane(page, isMobile, 'Edit');
  const items = page.getByRole('group', { name: 'Items' });
  await items.locator('summary').first().click();
  const icon = items.getByLabel('Icon').first();
  await icon.selectOption('');
  await expect(icon).toHaveValue('');
  await expect(page.getByRole('status')).toHaveText('Saved');
});

test('motion "none" shows the pixel avatar at once, with no intro', async ({ page, isMobile }) => {
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page.getByRole('complementary', { name: 'Sections' }).getByRole('button', { name: 'Design' }).click();
  await showPane(page, isMobile, 'Edit');
  await page.getByRole('group', { name: 'Motion', exact: true }).getByRole('button', { name: /none/i }).click();
  await expect(page.getByRole('status')).toHaveText('Saved');
  await page.reload();
  await showPane(page, isMobile, 'Preview');
  await expect(preview(page).locator('html')).toHaveAttribute('data-motion', 'none');
  // The intro takes about two seconds; with motion off the sharp picture is there as soon as it loads.
  await expect(preview(page).locator('section[data-kind="hero"] canvas.opacity-0').first()).toBeAttached({
    timeout: 800
  });
  // A block waiting below the fold (use-reveal's data-wait) shows at once too, before any scroll.
  const waiting = preview(page).locator('[data-wait]');
  await expect(waiting.first()).toBeAttached();
  const hidden = await waiting.evaluateAll((els) => els.filter((el) => getComputedStyle(el).opacity !== '1').length);
  expect(hidden).toBe(0);
});

test('social links show their real names, not raw values', async ({ page, isMobile }) => {
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page.getByLabel('Add a section').selectOption({ label: 'Social links' });
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await showPane(page, isMobile, 'Edit');
  await expect(page.locator('.pf-item-title', { hasText: /^GitHub$/ })).toBeVisible();
  await expect(page.locator('.pf-item-title', { hasText: /^github$/ })).toHaveCount(0);
});

test('gallery lightbox: arrow keys move, Esc closes, focus goes back', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard test');
  await open(page);
  await page.getByLabel('Add a section').selectOption({ label: 'Gallery' });
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  const frame = preview(page);
  const second = frame.getByRole('button', { name: /Open picture 2 of 3/ });
  await second.click();
  const dialog = frame.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText('2 / 3')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(dialog.getByText('3 / 3')).toBeVisible();
  await expect(dialog.getByText('Coastal lighthouse')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(second).toBeFocused();
});

// Hero games: picked in the hero editor, loaded on Play, played by keyboard, paused, and still with reduced motion.
const GAME_PLAY = [
  { id: 'pairs', label: 'Pixel pairs', keys: [] },
  { id: 'football', label: 'Pixel football', keys: ['ArrowRight', ' ', 'ArrowUp'] },
  { id: 'volleyball', label: 'Beach volleyball', keys: ['ArrowLeft', 'ArrowUp', ' '] },
  { id: 'cricket', label: 'Pixel cricket', keys: ['KeyA', ' ', 'ArrowRight'] },
  { id: 'runner', label: 'Pixel runner', keys: ['ArrowUp', ' ', 'ArrowDown'] },
  { id: 'fold', label: 'Paper plane', keys: ['ArrowUp', ' ', 'ArrowUp'] },
  { id: 'anvil', label: 'Name forge', keys: [' ', 'Enter'] },
  { id: 'snake', label: 'Byte snake', keys: ['ArrowUp', 'ArrowRight', 'ArrowDown'] },
  { id: 'chase', label: 'Poster chase', keys: ['ArrowUp', 'ArrowLeft', 'ArrowDown'] }
] as const;
for (const g of GAME_PLAY) {
  test(`hero game ${g.id}: picked, loaded on Play, played by keyboard, paused`, async ({
    page,
    isMobile
  }, testInfo) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await open(page);
    await preview(page).locator('section[data-kind="hero"]').click();
    await page.getByLabel('Game').selectOption(g.id);
    await showPane(page, isMobile, 'Preview');
    const game = preview(page).getByRole('group', { name: g.label, exact: true });
    await expect(game).toBeVisible();
    // Nothing loaded or moving before Play, except the computer's demo match of the games with touch buttons (as in
    // the app: with a mouse, motion allowed, once the game is on screen).
    if (['football', 'volleyball', 'cricket'].includes(g.id))
      await expect(game.locator('canvas')).toHaveCount(isMobile ? 0 : 1);
    else await expect(game.locator('canvas, .pf-game-tile')).toHaveCount(0);
    await game.getByRole('button', { name: 'Play' }).click();
    if (g.id === 'pairs') {
      await game.getByRole('button', { name: /^Tile 1, / }).click();
      await game.getByRole('button', { name: /^Tile 2, / }).click();
      await expect(game.getByText('Moves 1')).toBeVisible();
      // A third tile turns at once, also while a wrong pair is still shown.
      await game.getByRole('button', { name: /^Tile 3, / }).click();
      await expect(game.getByRole('button', { name: /^Tile 3, / })).not.toHaveAccessibleName(/hidden/, {
        timeout: 500
      });
      // Tiles a finger can hit on a phone.
      const tile = (await game.locator('.pf-game-tile').first().boundingBox())!;
      if (isMobile) expect(Math.min(tile.width, tile.height)).toBeGreaterThanOrEqual(44);
    } else {
      const area = game.getByRole('application', { name: `${g.label}, play area` });
      await area.focus();
      for (const key of g.keys) await page.keyboard.press(key);
      await expect(area).toBeFocused();
    }
    if (g.id === 'football' && isMobile) {
      // The pad (touch screens only) works by keyboard too: Enter on a focused button runs one step.
      const right = game.getByRole('button', { name: 'Run right' });
      expect((await right.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await right.focus();
      await page.keyboard.press('Enter');
      await expect(right).toBeFocused();
    }
    if (['runner', 'snake', 'fold', 'chase'].includes(g.id))
      await game.screenshot({ path: testInfo.outputPath(`${g.id}.png`) });
    await game.getByRole('button', { name: 'Pause' }).click();
    await expect(game.getByRole('button', { name: 'Resume' })).toBeVisible();
    await expect(game.getByText(/^Paused\./)).toBeAttached();
    expect(errors).toEqual([]);
  });
}

test('hero games stay still with reduced motion; the memory grid still plays', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await preview(page).locator('section[data-kind="hero"]').click();
  await page.getByLabel('Game').selectOption('football');
  await showPane(page, isMobile, 'Preview');
  const football = preview(page).getByRole('group', { name: 'Pixel football', exact: true });
  await expect(football.getByText('Motion is off, so this game does not run.')).toBeVisible();
  await expect(football.getByRole('button', { name: 'Play' })).toHaveCount(0);
  // A game that cannot run offers no Sound switch.
  await expect(football.getByRole('button', { name: 'Sound' })).toHaveCount(0);
  await showPane(page, isMobile, 'Edit');
  await page.getByLabel('Game').selectOption('pairs');
  await showPane(page, isMobile, 'Preview');
  await expect(
    preview(page).getByRole('group', { name: 'Pixel pairs', exact: true }).getByRole('button', { name: 'Play' })
  ).toBeVisible();
  // None turns the game off.
  await showPane(page, isMobile, 'Edit');
  await page.getByLabel('Game').selectOption('');
  await showPane(page, isMobile, 'Preview');
  await expect(preview(page).locator('.pf-game')).toHaveCount(0);
});

/** Opens "Edit with AI" on the Stack (skills) section. */
async function askAiOnStack(page: Page, isMobile: boolean) {
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page
    .getByRole('complementary', { name: 'Sections' })
    .getByRole('button', { name: 'Stack', exact: true })
    .click();
  await expect(page.getByRole('heading', { level: 2, name: 'Stack' })).toBeVisible();
  await page.getByRole('button', { name: 'Edit with AI' }).click();
  return page.getByRole('group', { name: 'Edit with AI' });
}

test('the wizard focuses each new step title, and the Editor after it closes', async ({ page, isMobile }) => {
  await page.goto('/');
  const wizard = page.getByRole('dialog', { name: 'Start your portfolio' });
  await wizard.getByRole('button', { name: 'Skip' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Pick a theme' })).toBeFocused();
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Start your portfolio' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog.pf-wizard[open]')).toHaveCount(0);
  // On a phone the Editor is hidden behind the preview: the pane switch takes focus.
  if (isMobile)
    await expect(
      page.getByRole('navigation', { name: 'Panels' }).getByRole('button', { name: 'Preview' })
    ).toBeFocused();
  else await expect(page.getByRole('heading', { level: 2, name: 'Profile' })).toBeFocused();
});

/** Answers the site read with the shipped apps/site config (replacing "no saved site"), its profile changed by `edit`. */
async function shippedSite(page: Page, edit: (profile: Record<string, unknown>) => void = () => {}) {
  const config = JSON.parse(fs.readFileSync('apps/site/portfolio.config.json', 'utf8')) as {
    profile: Record<string, unknown>;
  };
  edit(config.profile);
  await page.route('**/api/site', (route) =>
    route.request().method() === 'GET' ? route.fulfill({ json: { config } }) : route.fallback()
  );
}

test('the shipped site, on a first start, shows the welcome wizard, and Skip closes it', async ({ page }) => {
  await shippedSite(page);
  await open(page);
});

test('a saved site with its own profile starts without the wizard', async ({ page }) => {
  await shippedSite(page, (profile) => (profile.name = 'Hassaan Test'));
  await page.goto('/');
  await expect(preview(page).getByRole('heading', { level: 1, name: 'Hassaan Test' })).toBeAttached();
  await expect(page.locator('dialog.pf-wizard[open]')).toHaveCount(0);
});

test('a new headline in the wizard ends the demo rotating headlines', async ({ page }) => {
  await page.goto('/');
  // The demo's rotating headlines start with its headline.
  await expect(preview(page).getByText('Full-stack developer', { exact: true }).first()).toBeAttached();
  await page.getByRole('dialog').getByLabel('Headline').fill('Pipe welder');
  await closeWizard(page);
  await expect(preview(page).getByText('Pipe welder').first()).toBeAttached();
  // With the rotating headlines left, the hero would still show the demo's lines and not the new one.
  await expect(preview(page).getByText('Full-stack developer', { exact: true })).toHaveCount(0);
});

test('with no AI connected, the wizard links to the AI helper step', async ({ page, isMobile }) => {
  const p = { id: 'anthropic', label: 'Anthropic', kind: 'key', fields: ['key'], model: 'm', ready: false };
  await page.route('**/api/settings', (route) =>
    route.fulfill({
      json: {
        provider: p.id,
        model: 'm',
        baseUrl: '',
        keyLast4: '',
        exportDir: '',
        providers: [{ ...p, baseUrl: '', keyLast4: '', hasKey: false, message: 'Add your API key first.' }]
      }
    })
  );
  await page.goto('/');
  const wizard = page.getByRole('dialog', { name: 'Start your portfolio' });
  await wizard.getByRole('button', { name: 'AI helper step' }).click();
  await expect(wizard).toBeHidden();
  const heading = page.getByRole('heading', { level: 2, name: 'AI helper' });
  await expect(heading).toBeVisible();
  await expect(heading).toBeFocused();
  if (isMobile)
    await expect(
      page.getByRole('navigation', { name: 'Panels' }).getByRole('button', { name: 'Edit', exact: true })
    ).toHaveAttribute('aria-pressed', 'true');
});

test('a pick in the rail moves focus to the Editor: its field for AI, its heading on a phone', async ({
  page,
  isMobile
}) => {
  await open(page);
  await showPane(page, isMobile, 'Sections');
  const rail = page.getByRole('complementary', { name: 'Sections' });
  const change = rail.getByRole('button', { name: 'Change the sections with AI' });
  await expect(change).toHaveAttribute('aria-expanded', 'false');
  await change.click();
  await expect(page.getByLabel('What to change')).toBeFocused();
  if (!isMobile) await expect(change).toHaveAttribute('aria-expanded', 'true');
  await showPane(page, isMobile, 'Sections');
  await rail.getByRole('button', { name: 'Site', exact: true }).click();
  // On a phone the rail hides: focus must not stay on its button.
  if (isMobile) await expect(page.getByRole('heading', { level: 2, name: 'Site' })).toBeFocused();
});

test('Edit with AI on a section: send, see the changes, Accept, Undo', async ({ page, isMobile }) => {
  // The builder's own route answers, with the fake provider: no key, no network.
  const sent: { headers?: Record<string, string>; body?: Record<string, unknown> } = {};
  page.on('request', (r) => {
    if (!r.url().endsWith('/api/ai')) return;
    sent.headers = r.headers();
    sent.body = r.postDataJSON();
  });
  const ai = await askAiOnStack(page, isMobile);
  const send = ai.getByRole('button', { name: 'Send' });
  // Nothing can be sent without an instruction, and the screen says what goes where.
  await expect(send).toBeDisabled();
  await expect(
    ai.getByText(/This sends your instruction and this section's text, its layout and its title to Fake provider/)
  ).toBeVisible();
  await ai
    .getByLabel('What to change')
    .fill(`Keep only forge welding\n${fakeSays({ reply: { items: [{ name: 'Forge welding', group: 'Craft' }] } })}`);
  await send.click();
  await expect(ai.getByRole('list', { name: 'Changes' })).toContainText('Forge welding');
  expect(sent.headers).not.toHaveProperty('x-ai-key');
  expect(sent.body).toMatchObject({ provider: 'fake', model: 'fake-1' });
  expect(sent.body).not.toHaveProperty('key');
  expect(String(sent.body?.user)).toContain('Keep only forge welding');
  // Until Accept it is only a proposal.
  await showPane(page, isMobile, 'Preview');
  await expect(preview(page).getByText('Forge welding')).toHaveCount(0);
  await showPane(page, isMobile, 'Edit');
  await ai.getByRole('button', { name: 'Accept' }).click();
  // The form closes; focus goes back to its Edit with AI button, not to the page.
  await expect(page.getByRole('button', { name: 'Edit with AI' })).toBeFocused();
  await showPane(page, isMobile, 'Preview');
  await expect(preview(page).getByText('Forge welding').first()).toBeAttached();
  await expect(preview(page).getByText('Vitest')).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('Saved');
  // One Undo takes the whole change back.
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(preview(page).getByText('Forge welding')).toHaveCount(0);
  await expect(preview(page).getByText('Vitest').first()).toBeAttached();
});

test('Edit with AI: a reply that does not fit is refused with its path, Reject writes nothing, Cancel stops a request', async ({
  page,
  isMobile
}) => {
  const ai = await askAiOnStack(page, isMobile);
  const box = ai.getByLabel('What to change');
  const send = ai.getByRole('button', { name: 'Send' });
  await box.fill(`Shorter\n${fakeSays({ reply: { items: [{ name: 'React' }] } })}`);
  await send.click();
  await expect(ai.getByRole('alert')).toContainText('items.0.group');
  await box.fill(`Shorter\n${fakeSays({ reply: { items: [{ name: 'Forge welding', group: 'Craft' }] } })}`);
  await send.click();
  // The diff takes focus when it arrives; Reject puts it back on Send.
  await expect(ai.getByRole('group', { name: 'Proposed change' })).toBeFocused();
  await ai.getByRole('button', { name: 'Reject' }).click();
  await expect(ai.getByRole('list', { name: 'Changes' })).toHaveCount(0);
  await expect(send).toBeFocused();
  await expect(page.getByRole('button', { name: 'Undo' })).toBeDisabled();
  // A request that waits can be cancelled, and that is not an error.
  await box.fill(`Shorter\n${fakeSays({ wait: 60_000, reply: {} })}`);
  await send.click();
  // While it waits the button keeps focus, is off, and the wait is announced.
  const waiting = ai.getByRole('button', { name: /^Waiting for / });
  await expect(waiting).toBeFocused();
  await expect(waiting).toHaveAttribute('aria-disabled', 'true');
  await expect(ai.getByRole('status')).toHaveText(/^Waiting for /);
  await ai.getByRole('button', { name: 'Cancel' }).click();
  await expect(send).toBeEnabled();
  await expect(send).toBeFocused();
  await expect(ai.getByRole('status')).toHaveText('');
  await expect(ai.getByRole('alert')).toHaveCount(0);
  await expect(ai.getByRole('list', { name: 'Changes' })).toHaveCount(0);
});

test('an API key goes to the settings route once and is never kept in the browser', async ({ page, isMobile }) => {
  const KEY = 'sk-test-0123456789abcdWXYZ';
  // All tests share one settings file, so this one answers the settings route itself.
  const provider = (hasKey: boolean) => ({
    id: 'anthropic',
    label: 'Anthropic',
    kind: 'key',
    fields: ['key'],
    model: 'model-1',
    baseUrl: '',
    keyLast4: hasKey ? 'WXYZ' : '',
    hasKey,
    ready: hasKey,
    message: hasKey ? undefined : 'Add your API key first.'
  });
  const settings = (hasKey: boolean) => ({
    provider: 'anthropic',
    model: 'model-1',
    baseUrl: '',
    keyLast4: hasKey ? 'WXYZ' : '',
    exportDir: '',
    providers: [provider(hasKey)]
  });
  const saves: Record<string, unknown>[] = [];
  await page.route('**/api/settings', async (route) => {
    if (route.request().method() === 'GET') return route.fulfill({ json: settings(false) });
    saves.push(route.request().postDataJSON());
    await route.fulfill({ json: settings(true) });
  });
  // An older version kept the key in this browser's storage.
  await page.addInitScript(
    (old) =>
      localStorage.getItem('pf-builder-ai') === null &&
      !sessionStorage.getItem('moved') &&
      localStorage.setItem('pf-builder-ai', old),
    JSON.stringify({ provider: 'anthropic', model: 'model-1', key: KEY })
  );
  const ai = await askAiOnStack(page, isMobile);
  await ai.getByLabel('What to change').fill('Shorter');
  // Without a key nothing can be sent, and the screen says why.
  await expect(ai.getByRole('button', { name: 'Send' })).toBeDisabled();
  await expect(ai.getByText('Add your API key first.')).toBeVisible();
  // The builder offers it at load, in its notices, before the AI helper is opened.
  const old = page.getByRole('group', { name: 'API key from an older version' });
  await page.evaluate(() => sessionStorage.setItem('moved', '1'));
  await old.getByRole('button', { name: 'Move the key' }).click();
  await expect(old).toHaveCount(0);
  expect(saves).toEqual([{ provider: 'anthropic', key: KEY }]);
  await expect(ai.getByRole('button', { name: 'Send' })).toBeEnabled();
  // With a key the settings fold to one row; opened, they show its last 4 characters only.
  const change = ai.getByRole('button', { name: 'Connection settings' });
  await expect(ai.getByLabel('API key')).toHaveCount(0);
  await change.click();
  await expect(ai.getByText(/A key ending in WXYZ is saved/)).toBeVisible();
  // A new key typed in the field goes the same way, the screen folds again, and the field is emptied.
  await ai.getByLabel('API key').fill(`${KEY}2`);
  await ai.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(change).toHaveAttribute('aria-expanded', 'false');
  expect(saves[1]).toMatchObject({ provider: 'anthropic', key: `${KEY}2` });
  await change.click();
  await expect(ai.getByLabel('API key')).toHaveValue('');
  const stored = await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }]));
  expect(stored).not.toContain(KEY);
  expect(stored).not.toContain('pf-builder-ai');
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the Score step, the Export dialog and Edit with AI pass axe, ${colorScheme}`, async ({ page, isMobile }) => {
    test.slow(); // Many parts and an axe run: close to the limit on a busy machine.
    await page.emulateMedia({ colorScheme });
    const tags = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];
    const ai = await askAiOnStack(page, isMobile);
    await ai
      .getByLabel('What to change')
      .fill(`Keep one\n${fakeSays({ reply: { items: [{ name: 'Forge welding', group: 'Craft' }] } })}`);
    await ai.getByRole('button', { name: 'Send' }).click();
    await expect(ai.getByRole('list', { name: 'Changes' })).toBeVisible();
    expect((await new AxeBuilder({ page }).withTags(tags).analyze()).violations).toEqual([]);
    // The Score step is a slot in the rail; the keyboard opens it.
    await showPane(page, isMobile, 'Sections');
    await page.getByRole('complementary', { name: 'Sections' }).getByRole('button', { name: 'Score' }).press('Enter');
    await expect(page.getByRole('heading', { level: 2, name: 'Score' })).toBeVisible();
    expect((await new AxeBuilder({ page }).withTags(tags).analyze()).violations).toEqual([]);
    // Export is a slot in the top bar; Esc closes its dialog.
    await page.getByRole('button', { name: 'Export' }).click();
    const dialog = page.getByRole('dialog', { name: 'Export' });
    await expect(dialog).toBeVisible();
    expect((await new AxeBuilder({ page }).withTags(tags).analyze()).violations).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });
}

test('a saved site that cannot be read turns Save off until the person allows it', async ({ page }) => {
  // This answer replaces the "no saved site" one from beforeEach.
  await page.route('**/api/site', (route) =>
    route.request().method() === 'GET'
      ? route.fulfill({ status: 500, json: { error: 'The saved config could not be read. EIO' } })
      : route.continue()
  );
  await open(page);
  const alert = page.getByRole('alert').filter({ hasText: 'could not be read' });
  await expect(alert).toContainText('nothing there is overwritten');
  const save = page.getByRole('button', { name: 'Save to site' });
  await expect(save).toBeDisabled();
  expect(
    (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations
  ).toEqual([]);
  await alert.getByRole('button', { name: 'Allow saving over it' }).click();
  await expect(alert).toHaveCount(0);
  await expect(save).toBeEnabled();
});

test('Fill from my CV: send the text, see the changes, Accept fills the profile', async ({ page, isMobile }) => {
  const fill = {
    profile: { name: 'Hassaan', headline: 'Pipe welder at Acme Labs' },
    experience: [],
    education: [],
    certifications: [],
    skills: [{ name: 'Forge welding', group: 'Craft' }],
    projects: [],
    testimonials: [],
    openSource: [],
    stats: [],
    services: [],
    publications: []
  };
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page.getByRole('button', { name: 'AI helper' }).click();
  const cv = page.getByRole('group', { name: 'Fill from my CV' });
  await cv.getByLabel('CV text').fill(`Hassaan, pipe welder at Acme Labs\n${fakeSays({ reply: fill })}`);
  await cv.getByRole('button', { name: 'Read my CV' }).click();
  await expect(cv.getByRole('list', { name: 'Changes' })).toContainText('Pipe welder at Acme Labs');
  expect(
    (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations
  ).toEqual([]);
  await cv.getByRole('button', { name: 'Accept' }).click();
  await expect(cv.getByText('Applied.')).toBeVisible();
  await expect(cv.getByRole('button', { name: 'Read my CV' })).toBeFocused();
  await showPane(page, isMobile, 'Preview');
  await expect(preview(page).getByText('Forge welding').first()).toBeAttached();
});
