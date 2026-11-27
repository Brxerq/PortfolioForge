import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** Best-practice rules the WCAG tags leave out: one h1, one main, everything in a landmark, headings in order. */
const PAGE_RULES = ['page-has-heading-one', 'landmark-one-main', 'region', 'heading-order', 'landmark-unique'];
const pageRules = async (page: Page) => (await new AxeBuilder({ page }).withRules(PAGE_RULES).analyze()).violations;

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`demo site, ${colorScheme}`, () => {
    test.use({ colorScheme });

    test('renders the hero and passes axe', async ({ page }) => {
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1, name: 'Hassaan' })).toBeVisible();
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations).toEqual([]);
      expect(await pageRules(page)).toEqual([]);
    });

    test('follows the colour scheme', async ({ page }) => {
      await page.goto('/');
      const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      expect(bg).toBe(colorScheme === 'dark' ? 'rgb(7, 10, 20)' : 'rgb(252, 252, 254)');
    });
  });
}

test('no horizontal scroll at 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('an activity cell shows its tooltip on hover, above it, and drops it on leave', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a tap shows no tooltip');
  await page.goto('/');
  const cell = page.locator('[data-heat] rect[data-level]').nth(200);
  await cell.scrollIntoViewIfNeeded();
  // The section's entrance may still move the graph; hover only once the cell stands still.
  await expect
    .poll(async () => {
      const before = await cell.boundingBox();
      await page.waitForTimeout(100);
      return JSON.stringify(before) === JSON.stringify(await cell.boundingBox());
    })
    .toBe(true);
  await cell.hover();
  const tip = page.locator('[data-slot=tooltip-content]');
  await expect(tip).toHaveText('7 contributions on 20 Aug 2025');
  await expect(tip).toHaveAttribute('data-side', 'top');
  // Centred over the cell (1 px for sub-pixel rounding, which differs on Linux), 8 px off, once its fade-in has played.
  await expect
    .poll(async () => {
      const [t, c] = [(await tip.boundingBox())!, (await cell.boundingBox())!];
      return [Math.abs(t.x + t.width / 2 - (c.x + c.width / 2)) <= 1, Math.round(c.y - (t.y + t.height))];
    })
    .toEqual([true, 8]);
  await page.mouse.move(2, 2);
  await expect(tip).toHaveCount(0);
});

test('skip link moves focus to the main content', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard test');
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
});

test('writes only the files this config needs, and a 404 page in the site language', async ({ page, request }) => {
  // The demo has no site address and no PNG favicon: their routes answer 410 at build time, so no file is written.
  expect((await request.get('/site.webmanifest')).status()).toBe(200);
  expect((await request.get('/robots.txt')).status()).toBe(200);
  // Always there: without a PNG favicon, a dot in the accent colour inside an ICO.
  const ico = await request.get('/favicon.ico');
  expect(ico.status()).toBe(200);
  expect([...(await ico.body()).subarray(0, 4)]).toEqual([0, 0, 1, 0]);
  expect((await request.get('/sitemap.xml')).status()).toBe(404);
  expect((await request.get('/apple-touch-icon.png')).status()).toBe(404);
  const res = await page.goto('/no-such-page/');
  expect(res?.status()).toBe(404);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page).toHaveTitle('Page not found · Hassaan - Full-stack developer');
  // The 404 page wears the site's look and leads home.
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'classic');
  await expect(page.locator('body')).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
});

test('prints as a plain page: no nav, dock, games or canvas, dark text on white, links written out', async ({
  page
}) => {
  await page.emulateMedia({ media: 'print' });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Hassaan' })).toBeVisible();
  for (const hidden of ['nav', 'canvas', '.pf-game', '.pf-layer']) {
    for (const el of await page.locator(hidden).all()) await expect(el).toBeHidden();
  }
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(page.locator('body')).toHaveCSS('color', 'rgb(0, 0, 0)');
  // Visible only: print hides the hero buttons, and a hidden link has no ::after.
  const link = page.locator('main a[href^="https:"]:not(:has(svg)):visible').first();
  const after = await link.evaluate((a) => getComputedStyle(a, '::after').content);
  expect(after).toContain('https://');
});

test('print shows blocks that wait for a scroll reveal', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Hassaan' })).toBeVisible();
  // Print straight after load: nothing has scrolled in yet.
  await page.locator('main [data-wait]').first().waitFor({ state: 'attached' });
  await page.emulateMedia({ media: 'print' });
  const waiting = await page
    .locator('main [data-wait]')
    .evaluateAll((els) => els.map((el) => getComputedStyle(el).opacity));
  expect(waiting.length).toBeGreaterThan(0);
  expect(waiting.filter((o) => o !== '1')).toEqual([]);
  // Paper's own rules (paper.css, not in the demo's bundle) hide a waiting head's children and scale its rule to 0, with higher specificity than print.css.
  const paper = await page.evaluate(() => {
    document.head.insertAdjacentHTML(
      'beforeend',
      `<style>html[data-theme] [data-paper] .pp-head[data-wait] > * { opacity: 0 }
      html[data-theme] [data-paper] .pp-head[data-wait]::before { content: ''; transform: scaleX(0) }</style>`
    );
    document.documentElement.dataset.theme = 'paper';
    document
      .querySelector('main')!
      .insertAdjacentHTML(
        'beforeend',
        '<div data-paper><div class="pp-head" data-wait><span id="pp-child">x</span></div></div>'
      );
    return {
      child: getComputedStyle(document.getElementById('pp-child')!).opacity,
      rule: getComputedStyle(document.querySelector('.pp-head')!, '::before').transform
    };
  });
  expect(paper.child).toBe('1');
  expect(paper.rule).toBe('none');
});

test('the search button name holds its visible text', async ({ page }) => {
  await page.goto('/');
  const results = await new AxeBuilder({ page }).withRules(['label-content-name-mismatch']).analyze();
  expect(results.violations).toEqual([]);
});

test('a long unbroken word stays inside the blog post at 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/blog/before-i-ship/');
  const post = page.locator('section[data-post]');
  await post
    .locator('p')
    .nth(1)
    .evaluate((p) => {
      p.textContent = 'x'.repeat(60);
    });
  const box = await post
    .locator('p')
    .nth(1)
    .evaluate((p) => {
      const el = p.closest('.grid')!;
      return {
        right: el.getBoundingClientRect().right,
        inner: window.innerWidth,
        scroll: el.scrollWidth,
        client: el.clientWidth
      };
    });
  expect(box.right).toBeLessThanOrEqual(box.inner);
  expect(box.scroll).toBeLessThanOrEqual(box.client);
});

test('the menu button reports its state and Escape closes it', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto('/');
  const menu = page.locator('header > div > button').first();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await page.locator('header nav:visible a').first().focus();
  await page.keyboard.press('Escape');
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(menu).toBeFocused();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the 404 page passes axe, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/no-such-page/');
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(results.violations).toEqual([]);
    expect(await pageRules(page)).toEqual([]);
  });
}
