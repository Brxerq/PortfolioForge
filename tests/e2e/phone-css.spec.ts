import { expect, test, type Page } from '@playwright/test';
import { LANGS_BASE } from './langs-fixture';
import { serveLangs } from './langs-server';
import { demo, noSavedSite, type Config } from './helpers';

// Phone layout fixes: small tap targets, text cut off at the largest text size, the Studio top bar and footer.

let origin = '';
serveLangs((at) => (origin = at));
test.beforeEach(async ({ page }) => noSavedSite(page));

const PALETTE: Record<string, string> = { classic: 'radix', terminal: 'phosphor', studio: 'poster' };
// Like helpers.showConfig, with the palette of the theme (that one knows Studio's and Midnight's only).
const showConfig = async (page: Page, config: Config, theme = 'studio') => {
  Object.assign(config.look, { theme, palette: PALETTE[theme], fonts: 'default', motion: 'none' });
  await page.goto('/preview');
  await expect
    .poll(async () => {
      await page.evaluate(
        (config) => window.postMessage({ type: 'config', config, selected: null, changed: null }, location.origin),
        config
      );
      return page.locator('html').getAttribute('data-theme');
    })
    .toBe(theme);
  await expect(page.locator('.pf-section').first()).toBeAttached();
};

const WIDTHS = [320, 390];

// A text leaf that reaches past the page's sides: <main> clips there, so the text is cut off. Text in a box that
// clips or scrolls on purpose, in an SVG or visually hidden is left out.
const clipped = (page: Page) =>
  page.evaluate(() => {
    const out: string[] = [];
    for (const el of document.querySelectorAll<HTMLElement>('body *')) {
      if (el instanceof SVGElement || el.closest('svg')) continue;
      if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim())) continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 1 || (r.right <= innerWidth + 1 && r.left >= -1)) continue;
      let scrolls = false;
      for (let a = el.parentElement; a && a.tagName !== 'MAIN'; a = a.parentElement)
        if (/hidden|clip|auto|scroll/.test(getComputedStyle(a).overflowX)) scrolls = true;
      if (!scrolls)
        out.push(
          `${String(el.className).slice(0, 40)} ${Math.round(r.left)}..${Math.round(r.right)} ${el.textContent?.trim().slice(0, 30)}`
        );
    }
    return out;
  });

for (const theme of ['classic', 'terminal', 'studio'])
  for (const width of WIDTHS)
    test(`text size 24: ${theme} at ${width} px cuts no text off`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      const config = demo();
      config.look.textSize = 24;
      await showConfig(page, config, theme);
      await page.waitForTimeout(500);
      expect(await clipped(page)).toEqual([]);
    });

for (const width of WIDTHS)
  test(`Terminal at ${width} px: project and docs links are at least 24 px tall`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await showConfig(page, demo(), 'terminal');
    const heights = await page
      .locator('.term-proj-link a')
      .evaluateAll((as) => as.map((a) => a.getBoundingClientRect().height));
    expect(heights.length).toBeGreaterThan(0);
    expect(Math.min(...heights)).toBeGreaterThanOrEqual(24);
    // Each link starts on its bullet's line, not under it.
    const drop = await page
      .locator('.term-proj-link')
      .evaluateAll((ps) =>
        ps.map((p) => p.querySelector('a')!.getBoundingClientRect().top - p.getBoundingClientRect().top)
      );
    expect(Math.max(...drop)).toBeLessThan(4);
  });

for (const width of WIDTHS)
  test(`a section's own page at ${width} px: the Home link is at least 24 px tall`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(`${origin}${LANGS_BASE}/blog/`);
    const box = await page.locator('.pf-back').getByRole('link', { name: 'Home' }).boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(24);
    expect(box!.width).toBeGreaterThanOrEqual(24);
  });

test('Studio at 320 and 390 px: the link strip is gone, the sheet has the links', async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await showConfig(page, demo());
    await expect(page.locator('.st-menu-button')).toBeVisible();
    await expect(page.locator('.st-links')).toBeHidden();
  }
});

for (const width of [481, 640])
  test(`Studio at ${width} px: the link strip keeps clear of the Menu button`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await showConfig(page, demo());
    await expect(page.locator('.st-links')).toBeVisible();
    const gap = await page.evaluate(() => {
      const links = [...document.querySelectorAll('.st-links .st-link')].map((l) => l.getBoundingClientRect());
      const list = document.querySelector('.st-links')!.getBoundingClientRect();
      const button = document.querySelector('.st-menu-button')!.getBoundingClientRect();
      return { list: list.right <= button.left + 1, shown: links.some((r) => r.width > 0) };
    });
    expect(gap).toEqual({ list: true, shown: true });
  });

test('Studio: chrome.footer none draws no footer', async ({ page }) => {
  const config = demo();
  Object.assign(config.chrome, { footer: 'none' });
  await showConfig(page, config);
  await expect(page.locator('.st-foot')).toHaveCount(0);
});
