import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { FILTER_GALLERY, LANGS_BASE, LANGS_OUT, LANGS_POST, LANGS_TEXTS } from './langs-fixture';
import { serveLangs } from './langs-server';

// The highlights strip and the blog on the built site: the copy of langs-fixture.ts (globalSetup), in three
// languages under /repo, served as the host would.

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];
const POST = `blog/${LANGS_POST.slug}/`;
const AR_TITLE = LANGS_TEXTS.ar['What I check before I ship'];
let origin = '';
serveLangs((at) => (origin = at));

/** The strip, scrolled into view: off screen it does not move. */
async function strip(page: Page, home = `${LANGS_BASE}/`) {
  await page.goto(`${origin}${home}`);
  const box = page.locator('#highlights [data-highlights]');
  await box.scrollIntoViewIfNeeded();
  return box;
}
/** Where the first picture is on the page, twice, a little apart: equal when the strip is still. */
async function twice(page: Page) {
  const first = page.locator('#highlights [data-pf-item="0"]');
  const x = async () => (await first.boundingBox())!.x;
  const a = await x();
  await page.waitForTimeout(400);
  return [a, await x()] as const;
}
const moves = async (page: Page) => {
  const [a, b] = await twice(page);
  return a !== b;
};

test.describe('the highlights strip', () => {
  test('flows, and holds under the pointer, on keyboard focus and on its button', async ({ page, isMobile }) => {
    const box = await strip(page);
    await expect(box).toHaveAttribute('data-highlights', 'flow');
    // Away from the strip, so the pointer does not hold it.
    await page.mouse.move(0, 0);
    await expect.poll(() => moves(page)).toBe(true);

    if (!isMobile) {
      await box.hover();
      await expect.poll(() => moves(page)).toBe(false);
      await page.mouse.move(0, 0);
      await expect.poll(() => moves(page)).toBe(true);
    }

    // The keyboard: focus on a picture holds the strip and brings the picture into view.
    const second = page.locator('#highlights [data-pf-item="1"] button');
    const pause = page.locator('#highlights [data-highlights-pause]');
    await pause.focus();
    await page.keyboard.press('Shift+Tab');
    await expect(page.locator('#highlights [data-pf-item] button').last()).toBeFocused();
    await expect.poll(() => moves(page)).toBe(false);
    await expect(page.locator('#highlights [data-pf-item] button').last()).toBeInViewport();
    await page.keyboard.press('Tab');
    await expect(pause).toBeFocused();
    await expect.poll(() => moves(page)).toBe(true);

    // The button (WCAG 2.2.2): held until it is pressed again, and the held strip is a row to scroll.
    await expect(pause).toHaveAccessibleName('Pause');
    await page.keyboard.press('Enter');
    await expect(pause).toHaveAccessibleName('Resume');
    await expect.poll(() => moves(page)).toBe(false);
    expect(await box.evaluate((b) => getComputedStyle(b).overflowX)).toBe('auto');
    expect(await box.evaluate((b) => b.scrollWidth > b.clientWidth)).toBe(true);
    await page.keyboard.press('Enter');
    await expect(pause).toHaveAccessibleName('Pause');
    await page.mouse.move(0, 0);
    await expect.poll(() => moves(page)).toBe(true);
    await expect(second).toBeAttached();
  });

  test('its copies are hidden from the keyboard and screen readers, and embed no picture twice', async ({ page }) => {
    const box = await strip(page);
    await expect(box).toHaveAttribute('data-highlights', 'flow');
    const copies = box.locator('[data-copy]');
    expect(await copies.count()).toBeGreaterThan(0);
    for (const copy of await copies.all()) {
      await expect(copy).toHaveAttribute('aria-hidden', 'true');
      await expect(copy).toHaveAttribute('inert', '');
    }
    // Only the pictures themselves have a name: three buttons, however many copies follow them.
    await expect(box.getByRole('button')).toHaveCount(3);
    // Tab from the last picture leaves the row: no copy takes focus.
    await box.locator('[data-pf-item] button').last().focus();
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => Boolean(document.activeElement?.closest('[data-copy]')))).toBe(false);
    // The built page holds each picture once: the copies are made in the browser and point at the same files.
    const html = readFileSync(path.join(LANGS_OUT, 'index.html'), 'utf8');
    expect(html).not.toContain('data-copy');
    // An upload is an <img>; a built-in scene is an <image> in an SVG. Both name a file.
    const sources = await box
      .locator('img, image')
      .evaluateAll((all) => all.map((i) => i.getAttribute('src') ?? i.getAttribute('href')));
    expect(new Set(sources).size).toBe(3);
    expect(sources.every((src) => src && !src.startsWith('data:'))).toBe(true);

    const results = await new AxeBuilder({ page }).include('#highlights').withTags(TAGS).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
  });

  test('a click opens the picture large, on a copy too, with its caption as the link', async ({ page }) => {
    const box = await strip(page);
    await expect(box).toHaveAttribute('data-highlights', 'flow');
    await page.locator('#highlights [data-highlights-pause]').click();
    const dialog = page.getByRole('dialog');
    await box.locator('[data-pf-item="0"] button').click();
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('Team week by the lake');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    // The third picture's copy: inert, so the strip itself takes the click.
    const copy = box.locator('[data-copy] [data-at="2"]').first();
    await copy.scrollIntoViewIfNeeded();
    const at = (await copy.boundingBox())!;
    await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2);
    await expect(dialog).toBeVisible();
    const link = dialog.getByRole('link', { name: /A talk at the Northwind meetup/ });
    await expect(link).toHaveAttribute('href', 'https://example.com/talks/northwind');
    await expect(link).toHaveAttribute('rel', /noopener/);
  });

  test('stands still with reduced motion: a row to scroll, with no copies and no button', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const box = await strip(page);
    await expect(box).toHaveAttribute('data-highlights', 'still');
    await expect(box.locator('[data-copy]')).toHaveCount(0);
    await expect(page.locator('#highlights [data-highlights-pause]')).toBeHidden();
    expect(await moves(page)).toBe(false);
    expect(await box.evaluate((b) => getComputedStyle(b).overflowX)).toBe('auto');
    await expect(box.getByRole('button')).toHaveCount(3);
  });

  test('flows the other way on a right-to-left page', async ({ page }) => {
    const box = await strip(page, `${LANGS_BASE}/ar/`);
    await expect(box).toHaveAttribute('data-highlights', 'flow');
    await page.mouse.move(0, 0);
    // Toward its start: to the right in Arabic. One turn is far longer than this wait, so the row never wraps here.
    await expect
      .poll(async () => {
        const [a, b] = await twice(page);
        return b - a;
      })
      .toBeGreaterThan(0);
  });
});

test.describe('the blog', () => {
  test('a card opens the post on its own page, with its body, its links and a way back', async ({ page }) => {
    const failed: string[] = [];
    page.on('response', (r) => void (r.status() >= 400 && failed.push(r.url())));
    await page.goto(`${origin}${LANGS_BASE}/`);
    const blog = page.locator('#blog');
    // The draft is not listed.
    await expect(blog.locator('[data-pf-item]')).toHaveCount(1);
    await expect(blog).not.toContainText('Not ready yet');
    await blog.getByRole('link', { name: LANGS_POST.title }).click();
    await expect(page).toHaveURL(`${origin}${LANGS_BASE}/${POST}`);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(LANGS_POST.title);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page).toHaveTitle(new RegExp(`^${LANGS_POST.title} · `));
    const post = page.locator('[data-post]');
    await expect(post.getByRole('heading', { level: 2, name: 'The list' })).toBeVisible();
    await expect(post.locator('strong')).toHaveText('rely');
    await expect(post.getByRole('listitem').filter({ hasText: 'It runs from a clean checkout' })).toBeVisible();
    await expect(post.locator('blockquote')).toContainText('Slow is smooth');
    await expect(post.locator('pre code')).toHaveText('pnpm lint && pnpm test');
    await expect(post.getByRole('link', { name: 'notes' })).toHaveAttribute('href', 'https://example.com/notes');

    // Head tags: the post's own, with the site address and the sub-path.
    const head = (selector: string, attr: string) => page.locator(`head ${selector}`).getAttribute(attr);
    const address = `https://example.com${LANGS_BASE}/${POST}`;
    expect(await head('link[rel="canonical"]', 'href')).toBe(address);
    expect(await head('meta[name="description"]', 'content')).toBe(LANGS_POST.summary);
    expect(await head('meta[property="og:type"]', 'content')).toBe('article');
    expect(await head('meta[property="og:title"]', 'content')).toContain(LANGS_POST.title);
    expect(await head('link[rel="alternate"][hreflang="ar"]', 'href')).toBe(
      `https://example.com${LANGS_BASE}/ar/${POST}`
    );

    // Every local link of the post page leads somewhere: the language menu keeps the post, the way back the section.
    const links = await page.locator('a[href^="/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
    expect(links).toContain(`${LANGS_BASE}/ar/${POST}`);
    for (const href of new Set(links)) {
      const response = await page.request.get(`${origin}${href.split('#')[0]}`);
      expect(response.status(), href).toBe(200);
    }
    // No link to a part of the main page that is not on this page.
    expect(await page.locator('a[href^="#"]:not([href="#main"])').count()).toBe(0);

    const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);

    // The way back is the blog's list page, and its own way back the section on the home page.
    await post.getByRole('link', { name: 'Blog' }).click();
    await expect(page).toHaveURL(`${origin}${LANGS_BASE}/blog/`);
    await expect(page).toHaveTitle(/^Blog · /);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('#blog [data-pf-item]')).toHaveCount(1);
    await expect(page.locator('#work')).toHaveCount(0);
    const list = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(list.violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
    await page.locator('.pf-back').getByRole('link', { name: 'Home' }).click();
    await expect(page).toHaveURL(`${origin}${LANGS_BASE}/#blog`);
    await expect(page.locator('#blog')).toBeInViewport();
    expect(failed).toEqual([]);
  });

  test('a section with its own page draws every item there, under the sub-path', async ({ page }) => {
    await page.goto(`${origin}${LANGS_BASE}/work/`);
    await expect(page.locator('#work [data-pf-item]')).toHaveCount(FILTER_GALLERY.length);
    await expect(page.locator('#blog')).toHaveCount(0);
    expect(await page.locator('head link[rel="canonical"]').getAttribute('href')).toBe(
      `https://example.com${LANGS_BASE}/work/`
    );
    await expect(page.locator('[data-pf-languages] a[hreflang="ar"]').first()).toHaveAttribute(
      'href',
      `${LANGS_BASE}/ar/work/`
    );
    expect((await page.request.get(`${origin}${LANGS_BASE}/zh-Hant/work/`)).status()).toBe(200);
  });

  test('each language has the post, in its language and direction; a draft has no page', async ({ page }) => {
    await page.goto(`${origin}${LANGS_BASE}/ar/`);
    await page.locator('#blog').getByRole('link', { name: AR_TITLE }).click();
    await expect(page).toHaveURL(`${origin}${LANGS_BASE}/ar/${POST}`);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(AR_TITLE);
    await expect(page.getByRole('heading', { level: 2 })).toHaveText('القائمة');
    // A text with no translation shows in the main language; code is never translated and stays left to right.
    await expect(page.locator('[data-post] blockquote')).toContainText('Slow is smooth');
    await expect(page.locator('[data-post] pre')).toHaveAttribute('dir', 'ltr');
    // The language menu goes to the same post.
    await expect(page.locator('[data-pf-languages] a[hreflang="en"]').first()).toHaveAttribute(
      'href',
      `${LANGS_BASE}/${POST}`
    );

    for (const home of ['', 'ar/', 'zh-Hant/']) {
      expect(existsSync(path.join(LANGS_OUT, home, 'blog', LANGS_POST.slug, 'index.html')), home).toBe(true);
      expect(existsSync(path.join(LANGS_OUT, home, 'blog', 'not-ready')), home).toBe(false);
    }
    expect((await page.request.get(`${origin}${LANGS_BASE}/blog/not-ready/`)).status()).toBe(404);
  });

  test('the sitemap lists the post in every language, and no draft', async () => {
    const sitemap = readFileSync(path.join(LANGS_OUT, 'sitemap.xml'), 'utf8');
    const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((x) => x[1]);
    const site = `https://example.com${LANGS_BASE}/`;
    expect(urls).toEqual(
      ['', 'ar/', 'zh-Hant/'].flatMap((home) => ['', 'blog/', 'work/', POST].map((p) => `${site}${home}${p}`))
    );
  });

  test('the post keeps the theme a visitor switched to', async ({ page }) => {
    await page.goto(`${origin}${LANGS_BASE}/${POST}`);
    await page.getByRole('button', { name: 'Terminal: switch to this theme' }).first().click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'terminal');
    await expect(page.locator('[data-terminal]')).toBeVisible();
    await expect(page.locator('h1:visible')).toHaveText(LANGS_POST.title);
    await expect(page.locator('[data-post]:visible')).toHaveCount(1);
  });
});

test.describe('the category filter', () => {
  const logos = FILTER_GALLERY.filter((p) => p.category === 'Logos').map((p) => p.caption);

  for (const theme of ['Classic', 'Terminal']) {
    test(`shows only the picked category, and the lightbox walks only those, in ${theme}`, async ({ page }) => {
      await page.goto(`${origin}${LANGS_BASE}/`);
      if (theme !== 'Classic') {
        await page
          .getByRole('button', { name: `${theme}: switch to this theme` })
          .first()
          .click();
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme.toLowerCase());
      }
      const work = page.locator('section#work:visible');
      const filter = work.getByRole('group', { name: 'Show by category' });
      await expect(filter.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');
      const items = work.locator('[data-pf-item]:visible');
      await expect(items).toHaveCount(FILTER_GALLERY.length);

      await filter.getByRole('button', { name: 'Logos' }).click();
      await expect(filter.getByRole('button', { name: 'Logos' })).toHaveAttribute('aria-pressed', 'true');
      await expect(items).toHaveCount(logos.length);
      await expect(work.locator('[data-pf-item="1"]:visible')).toHaveCount(0);

      // The lightbox counts and walks the picked pictures only.
      await items.first().getByRole('button').first().click();
      const dialog = page.getByRole('dialog');
      await expect(dialog).toContainText(logos[0]!);
      await page.keyboard.press('ArrowRight');
      await expect(dialog).toContainText(logos[1]!);
      await page.keyboard.press('ArrowRight');
      await expect(dialog).toContainText(logos[0]!);
      await page.keyboard.press('Escape');

      await filter.getByRole('button', { name: 'All' }).click();
      await expect(items).toHaveCount(FILTER_GALLERY.length);
      const axe = await new AxeBuilder({ page }).include('#work').withTags(TAGS).analyze();
      expect(axe.violations).toEqual([]);
    });
  }
});
