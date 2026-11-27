import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { closeWizard, noSavedSite, open, preview, showPane } from './helpers';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];

test.beforeEach(async ({ page }) => {
  await noSavedSite(page);
});

test('the builder switches to Arabic (right to left) and Spanish, and keeps the choice', async ({ page }) => {
  await open(page);
  const html = page.locator('html');
  await expect(html).toHaveAttribute('dir', 'ltr');
  const pick = page.getByRole('combobox', { name: 'Builder language' });

  await pick.selectOption('ar');
  await expect(html).toHaveAttribute('lang', 'ar');
  await expect(html).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('combobox', { name: 'لغة المحرر' })).toHaveValue('ar');
  await expect(page.getByRole('group', { name: 'ألوان المحرر' })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('pf-builder-lang'))).toBe('ar');

  await page.getByRole('combobox', { name: 'لغة المحرر' }).selectOption('es');
  await expect(html).toHaveAttribute('lang', 'es');
  await expect(html).toHaveAttribute('dir', 'ltr');
  await expect(page.getByRole('group', { name: 'Colores del editor' })).toBeVisible();

  // Chinese uses its exact tag, left to right.
  await page.getByRole('combobox', { name: 'Idioma del editor' }).selectOption('zh-Hant');
  await expect(html).toHaveAttribute('lang', 'zh-Hant');
  await expect(html).toHaveAttribute('dir', 'ltr');
  await expect(page.getByRole('group', { name: '建構器配色' })).toBeVisible();
  // Japanese and Russian, left to right.
  await page.getByRole('combobox', { name: '建構器語言' }).selectOption('ja');
  await expect(html).toHaveAttribute('lang', 'ja');
  await expect(html).toHaveAttribute('dir', 'ltr');
  await expect(page.getByRole('group', { name: 'ビルダーの配色' })).toBeVisible();
  await page.getByRole('combobox', { name: 'ビルダーの言語' }).selectOption('ru');
  await expect(html).toHaveAttribute('lang', 'ru');
  await expect(page.getByRole('group', { name: 'Цвета конструктора' })).toBeVisible();
  // Urdu is not offered any more.
  await expect(page.getByRole('combobox', { name: 'Язык конструктора' }).locator('option[value="ur"]')).toHaveCount(0);
  await page.getByRole('combobox', { name: 'Язык конструктора' }).selectOption('es');

  // The choice stays in this browser.
  await page.reload();
  await expect(html).toHaveAttribute('lang', 'es');
  await expect(page.getByRole('combobox', { name: 'Idioma del editor' })).toHaveValue('es');
});

test.describe('in a browser set to Arabic', () => {
  test.use({ locale: 'ar-EG' });

  test('the builder starts in Arabic, right to left, and passes axe', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    const wizard = page.locator('dialog.pf-wizard[open]');
    await expect(wizard.getByRole('heading', { name: 'ابدأ ملف أعمالك' })).toBeVisible();
    for (let step = 0; step < 20 && (await wizard.isVisible()); step++)
      await wizard.getByRole('button', { name: 'تخطٍّ' }).click();
    await expect(wizard).toBeHidden();
    await expect(preview(page).getByRole('heading', { level: 1, name: 'Hassaan' })).toBeAttached();
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
    expect((await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations).toEqual([]);
  });
});

test('a site in Urdu is right to left, has its words in English and passes axe', async ({ page, isMobile }) => {
  await page.goto('/');
  await closeWizard(page);
  await showPane(page, isMobile, 'Sections');
  await page.getByRole('button', { name: 'Site', exact: true }).click();
  await page.getByRole('textbox', { name: /^Language/ }).fill('ur');
  await showPane(page, isMobile, 'Preview');
  const site = preview(page);
  await expect(site.locator('html')).toHaveAttribute('lang', 'ur');
  await expect(site.locator('html')).toHaveAttribute('dir', 'rtl');
  // The builder itself stays in its own language.
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  // Urdu page words are no longer shipped: they fall back to English.
  await expect(site.getByRole('button', { name: /^Search… (Ctrl K|⌘K)$/ })).toBeAttached();
  await expect(site.getByRole('heading', { level: 1, name: 'Hassaan' })).toBeVisible();
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
  expect((await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations).toEqual([]);

  // Japanese: left to right, its own words.
  await showPane(page, isMobile, 'Edit');
  await page.getByRole('textbox', { name: /^Language/ }).fill('ja');
  await showPane(page, isMobile, 'Preview');
  await expect(site.locator('html')).toHaveAttribute('lang', 'ja');
  await expect(site.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(site.getByRole('button', { name: /^検索… (Ctrl K|⌘K)$/ })).toBeAttached();

  // Back to English: dir goes back too.
  await showPane(page, isMobile, 'Edit');
  await page.getByRole('textbox', { name: /^Language/ }).fill('en');
  await expect(site.locator('html')).toHaveAttribute('dir', 'ltr');
});
