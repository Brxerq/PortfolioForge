import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { LANGS_BASE, LANGS_TEXTS } from './langs-fixture';
import { serveLangs } from './langs-server';

// The site in three languages, built under a sub-path by langs-fixture.ts (globalSetup) and served here as the
// host would: /repo/ for English, /repo/ar/ and /repo/zh-Hant/ for the others.

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];
let origin = '';
serveLangs((at) => (origin = at));

const PAGES = [
  { href: `${LANGS_BASE}/`, lang: 'en', dir: 'ltr', name: 'English' },
  { href: `${LANGS_BASE}/ar/`, lang: 'ar', dir: 'rtl', name: 'العربية' },
  { href: `${LANGS_BASE}/zh-Hant/`, lang: 'zh-Hant', dir: 'ltr', name: '繁體中文' }
];

test('each language is its own page under the sub-path, with its lang, dir, text and switch links', async ({
  page
}) => {
  const failed: string[] = [];
  page.on('response', (r) => void (r.status() >= 400 && failed.push(r.url())));
  for (const p of PAGES) {
    await page.goto(`${origin}${p.href}`);
    const html = page.locator('html');
    await expect(html).toHaveAttribute('lang', p.lang);
    await expect(html).toHaveAttribute('dir', p.dir);
    const headline = p.lang === 'en' ? 'Full-stack developer' : LANGS_TEXTS[p.lang as 'ar']['Full-stack developer'];
    await expect(page.getByText(headline).first()).toBeAttached();
    const menu = page.locator('[data-pf-languages]');
    await expect(menu).toHaveCount(1);
    const links = menu.locator('a[hreflang]');
    // Exactly these addresses: the letter case of zh-Hant matters on a host, even where the disk ignores it.
    expect(await links.evaluateAll((as) => as.map((a) => a.getAttribute('href')))).toEqual(PAGES.map((x) => x.href));
    await expect(menu.locator(`a[hreflang="${p.lang}"]`)).toHaveAttribute('aria-current', 'page');
  }
  expect(failed).toEqual([]);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the menu opens and its link goes to the other page', async ({ page }) => {
    await page.goto(`${origin}${LANGS_BASE}/`);
    const menu = page.locator('[data-pf-languages]').first();
    await menu.locator('summary').click();
    await menu.getByRole('link', { name: 'العربية' }).click();
    await expect(page).toHaveURL(`${origin}${LANGS_BASE}/ar/`);
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  });
});

for (const colorScheme of ['light', 'dark'] as const)
  test(`the Arabic page passes axe with the language menu open, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto(`${origin}${LANGS_BASE}/ar/`);
    const menu = page.locator('[data-pf-languages]:visible').first();
    await menu.locator('summary').click();
    await expect(menu.getByRole('link', { name: 'English' })).toBeVisible();
    const axe = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(axe.violations).toEqual([]);
  });

test('the built page ships its visitor theme: the switch draws Terminal and goes back', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${origin}${LANGS_BASE}/`);
  const html = page.locator('html');
  const themeSwitch = page.getByRole('button', { name: /: switch to this theme$/ }).first();
  await expect(themeSwitch).toHaveAccessibleName('Terminal: switch to this theme');
  await themeSwitch.click();
  await expect(html).toHaveAttribute('data-theme', 'terminal');
  await expect(page.locator('[data-terminal]')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Hassaan' })).toBeVisible();
  // The highlights strip scrolls inside its section: the page gets no sideways scroll from it.
  await expect(page.locator('#highlights [data-highlights]')).toBeAttached();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await page.getByRole('button', { name: 'Classic: switch to this theme' }).first().click();
  await expect(html).toHaveAttribute('data-theme', 'classic');
  await expect(page.locator('[data-terminal]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('the 404 page speaks the language of the path it was asked for, and its home link stays in that language', async ({
  page
}) => {
  await page.goto(`${origin}${LANGS_BASE}/ar/nothing-here`);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { level: 1, name: 'الصفحة غير موجودة' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'الرئيسية' })).toHaveAttribute('href', `${LANGS_BASE}/ar/`);
  await page.goto(`${origin}${LANGS_BASE}/nothing-here`);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('link', { name: 'Home' })).toHaveAttribute('href', `${LANGS_BASE}/`);
});

test('the 404 page keeps the theme a visitor switched to, and offers the same switch back', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${origin}${LANGS_BASE}/`);
  await page.getByRole('button', { name: 'Terminal: switch to this theme' }).first().click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'terminal');
  await page.goto(`${origin}${LANGS_BASE}/nothing-here`);
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'terminal');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.getByRole('button', { name: 'Classic: switch to this theme' }).click();
  await expect(html).toHaveAttribute('data-theme', 'classic');
  await expect(page.getByRole('button', { name: 'Terminal: switch to this theme' })).toBeVisible();
  expect(errors).toEqual([]);
});
