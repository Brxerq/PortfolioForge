import { expect, test, type Page } from '@playwright/test';
import { demo, noSavedSite, open, preview, showConfig, showPane, type Config } from './helpers';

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

const WIDE = 'Mwamba Wellingham Okonkwo Smith';
const EIGHT = ['about', 'stats', 'experience', 'projects', 'open-source', 'stack', 'education', 'contact'];

// Each bar link that shows: inside the list's content box, with room for the focus ring over and under it (6 px) in
// the clip box, and clear of the name; the others hidden (out of the Tab order).
const barLinks = (page: Page) =>
  page.evaluate(() => {
    const rtl = document.documentElement.dir === 'rtl';
    const name = document.querySelector('.st-wordmark')!.getBoundingClientRect();
    const list = document.querySelector('.st-links')!;
    const box = list.getBoundingClientRect();
    const s = getComputedStyle(list);
    const [left, right] = [box.left + parseFloat(s.paddingLeft), box.right - parseFloat(s.paddingRight)];
    const links = [...document.querySelectorAll<HTMLElement>('.st-links .st-link')];
    const shown = links.filter((l) => getComputedStyle(l).visibility !== 'hidden');
    const bad = shown.filter((l) => {
      const r = l.getBoundingClientRect();
      const clear = rtl ? r.right <= name.left + 1 : r.left >= name.right - 1;
      const inside = r.left >= left - 1 && r.right <= right + 1 && r.top - box.top >= 6 && box.bottom - r.bottom >= 6;
      return !clear || !inside;
    });
    return {
      width: innerWidth,
      shown: shown.length,
      bad: bad.map((l) => l.textContent),
      scroll: document.scrollingElement!.scrollWidth - innerWidth
    };
  });

for (const language of ['en', 'ar'])
  for (const [label, width, edit] of [
    ['the demo', 1024, () => {}],
    ['a long name', 1024, (c: Config) => (c.profile.name = WIDE)],
    ['a long name', 1440, (c: Config) => (c.profile.name = WIDE)],
    ['8 picked links', 1024, (c: Config) => (c.chrome.navSections = EIGHT)],
    [
      'a 16-letter name, 3 visitor themes and 2 languages',
      1024,
      (c: Config) => {
        c.profile.name = 'Hassaan Developer';
        c.look.visitorThemes = ['classic', 'terminal', 'forge'];
        Object.assign(c, {
          translations: [
            { language: 'fr', texts: {} },
            { language: 'de', texts: {} }
          ]
        });
      }
    ]
  ] as const)
    test(`theme Studio: at ${width} px with ${label}, no bar link lies under the name or takes focus unseen (${language})`, async ({
      page,
      isMobile
    }) => {
      test.skip(isMobile, 'The bar shows its links from 64rem.');
      await page.setViewportSize({ width, height: 800 });
      const config = demo();
      edit(config);
      if (language === 'ar') config.site.language = 'ar';
      await showConfig(page, config);
      await expect(page.locator('html')).toHaveAttribute('dir', language === 'ar' ? 'rtl' : 'ltr');
      await expect(page.locator('.st-links')).toBeVisible();
      await expect.poll(() => barLinks(page)).toMatchObject({ width, bad: [], scroll: 0 });
      const { shown } = await barLinks(page);
      // With the switches beside that name, not even the first link may fit: then none shows, none is cut.
      if (!label.includes('visitor themes')) expect(shown).toBeGreaterThan(0);
      // Every link Tab reaches in the bar is one that shows; the rest are in Search (the command menu).
      await expect(page.locator('.st-more')).toBeVisible();
      await page.locator('.st-wordmark').focus();
      const reached: string[] = [];
      for (let i = 0; i < 12; i++) {
        await page.keyboard.press('Tab');
        const at = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement;
          if (!el.closest('.st-links')) return null;
          const r = el.getBoundingClientRect();
          const box = el.closest('.st-links')!.getBoundingClientRect();
          return { text: el.textContent ?? '', inside: r.top >= box.top - 1 && r.bottom <= box.bottom + 1 };
        });
        if (!at) break;
        expect(at.inside, at.text).toBe(true);
        reached.push(at.text);
      }
      expect(reached).toHaveLength(shown);
      expect((await barLinks(page)).bad).toEqual([]);
    });

test('theme Studio: a name with wide letters stays inside its tile', async ({ page, isMobile }) => {
  const outside = () =>
    page.evaluate(() => {
      const tile = document.querySelector('.st-hero-name')!;
      const s = getComputedStyle(tile);
      const r = tile.getBoundingClientRect();
      const [left, right] = [r.left + parseFloat(s.paddingLeft), r.right - parseFloat(s.paddingRight)];
      const range = document.createRange();
      range.selectNodeContents(document.querySelector('.st-name')!);
      return [...range.getClientRects()].filter((l) => l.left < left - 1 || l.right > right + 1).length;
    });
  for (const name of ['Wemmwood', 'Emma Mwangi', 'Mwamba Wellingham'])
    for (const width of isMobile ? [360] : [1440]) {
      await page.setViewportSize({ width, height: 900 });
      const config = demo();
      config.profile.name = name;
      await showConfig(page, config);
      await expect(page.locator('.st-name')).toContainText(name.split(' ')[0]!);
      await expect.poll(outside, `${name} at ${width}`).toBe(0);
    }
});

test('theme Studio: at 320 px a section heading never breaks inside a word', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'The heading and its count share a line on wider pages.');
  await page.setViewportSize({ width: 320, height: 700 });
  await showConfig(page, demo());
  await expect(page.locator('[data-st-head]').first()).toBeAttached();
  // A word cut across two lines has two boxes.
  const cut = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('[data-st-head] a')].flatMap((a) => {
        const text = a.firstChild;
        if (!text?.textContent) return [];
        const range = document.createRange();
        return [...text.textContent.matchAll(/\S+/g)].flatMap((m) => {
          range.setStart(text, m.index);
          range.setEnd(text, m.index + m[0].length);
          return range.getClientRects().length > 1 ? [m[0]] : [];
        });
      })
    );
  await expect.poll(cut).toEqual([]);
});
