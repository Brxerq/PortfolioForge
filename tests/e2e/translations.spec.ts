import { expect, test, type Page } from '@playwright/test';
import { readTexts } from '../../apps/builder/lib/ai/translate-texts';
import { fakeSays, noSavedSite, open, preview, showPane } from './helpers';

// More languages of the site (config.translations) in the builder: "Add as a language" with the fake provider,
// and the Languages block under Site, by hand. The site's own language pages are in site-languages.spec.ts.

test.beforeEach(({ page }) => noSavedSite(page));

/** Answers every translate request through the fake provider, each text by `map` (else unchanged). */
const fakeTranslator = (page: Page, map: Record<string, string>) =>
  page.route('**/api/ai', async (route) => {
    const body = JSON.parse(route.request().postData()!) as { user: string };
    const reply = Object.fromEntries(Object.entries(readTexts(body.user)).map(([k, v]) => [k, map[v] ?? v]));
    await route.continue({ postData: JSON.stringify({ ...body, user: `${body.user}\n${fakeSays({ reply })}` }) });
  });

async function languages(page: Page, isMobile: boolean) {
  await showPane(page, isMobile, 'Sections');
  await page.getByRole('button', { name: 'Site', exact: true }).click();
  const block = page.getByRole('region', { name: 'Languages' });
  await expect(block).toBeVisible();
  return block;
}

test('Translate "Add as a language" keeps the site text and adds Arabic, shown in the preview', async ({
  page,
  isMobile
}) => {
  test.slow(); // One request per part of the page.
  await fakeTranslator(page, { 'Live sites': 'مواقع حية', 'Full-stack developer': 'مطور متكامل' });
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page
    .getByRole('complementary', { name: 'Sections' })
    .getByRole('button', { name: 'Translate', exact: true })
    .click();
  const editor = page.getByRole('region', { name: 'Editor' });
  await editor.getByLabel('Translate into').selectOption('ar');
  await editor.getByRole('radio', { name: 'Add as a language' }).check();
  await expect(editor.getByText(/adds a page at \/ar\//)).toBeVisible();
  await expect(editor.getByText(/texts of your site with no translation in this language yet/)).toBeVisible();
  await editor.getByRole('button', { name: 'Translate', exact: true }).click();
  const proposal = editor.getByRole('group', { name: 'Proposed change' });
  await proposal.getByRole('button', { name: 'Accept' }).click();
  await expect(editor.getByText('Language added. Undo (Ctrl+Z) takes it back.')).toBeVisible();

  // The site text stays in English.
  await showPane(page, isMobile, 'Preview');
  const html = preview(page).locator('html');
  await expect(html).toHaveAttribute('lang', 'en');
  await expect(preview(page).getByRole('heading', { level: 2, name: 'Live sites' })).toBeAttached();

  const block = await languages(page, isMobile);
  await expect(block.locator('.pf-site-languages-name')).toHaveText(['العربية']);
  await expect(block.getByText('Every text is translated')).toBeVisible();
  await block.getByRole('button', { name: 'Preview' }).click();
  await showPane(page, isMobile, 'Preview');
  await expect(html).toHaveAttribute('lang', 'ar');
  await expect(html).toHaveAttribute('dir', 'rtl');
  await expect(preview(page).getByRole('heading', { level: 2, name: 'مواقع حية' })).toBeAttached();
});

test('add a language by hand, type a translation, preview it, switch back in the preview, remove it', async ({
  page,
  isMobile
}) => {
  await open(page);
  const block = await languages(page, isMobile);
  await expect(block.getByText('Only the main language.', { exact: false })).toBeVisible();
  await block.getByLabel('Translate into').selectOption('zh-Hant');
  await block.getByRole('button', { name: 'Add language' }).click();
  const texts = block.getByRole('group', { name: 'Texts in 繁體中文' });
  await expect(texts).toBeVisible();
  await expect(block.getByText(/\d+ texts not translated yet/)).toBeVisible();
  const before = Number((await block.getByText(/\d+ texts not translated yet/).textContent())!.match(/\d+/)![0]);
  await texts.getByLabel('Full-stack developer', { exact: true }).fill('全端開發者');
  await expect(block.getByText(`${before - 1} texts not translated yet`)).toBeVisible();

  await block.getByRole('button', { name: 'Preview' }).click();
  await showPane(page, isMobile, 'Preview');
  const html = preview(page).locator('html');
  await expect(html).toHaveAttribute('lang', 'zh-Hant');
  // The preview redraws in the new language; under load that can take longer than the default 5 s.
  await expect(preview(page).getByText('全端開發者').first()).toBeAttached({ timeout: 15_000 });

  // The page's own language menu switches the preview, and never leaves it.
  const menu = preview(page).locator('[data-pf-languages]');
  await menu.locator('summary').click();
  await menu.getByRole('link', { name: 'English' }).click();
  await expect(html).toHaveAttribute('lang', 'en');
  expect(page.frames().some((f) => f.url().endsWith('/preview'))).toBe(true);

  await languages(page, isMobile);
  await block.getByRole('button', { name: 'Remove' }).first().click();
  await expect(block.getByText(/Remove 繁體中文 and its 1 translations\?/)).toBeVisible();
  await block.getByRole('alertdialog').getByRole('button', { name: 'Remove' }).click();
  await expect(block.getByText('Only the main language.', { exact: false })).toBeVisible();
});

test('moving a section keeps its translations', async ({ page, isMobile }) => {
  await open(page);
  const block = await languages(page, isMobile);
  await block.getByLabel('Translate into').selectOption('de');
  await block.getByRole('button', { name: 'Add language' }).click();
  await block
    .getByRole('group', { name: 'Texts in Deutsch' })
    .getByLabel('Live sites', { exact: true })
    .fill('Live-Seiten');
  await block.getByRole('button', { name: 'Preview' }).click();

  await showPane(page, isMobile, 'Sections');
  const move = page.getByRole('button', { name: 'Move Live sites up' });
  // With a mouse the arrows show on the row under the pointer.
  await page.getByRole('listitem').filter({ has: move }).hover();
  await move.click();
  await showPane(page, isMobile, 'Preview');
  await expect(preview(page).locator('html')).toHaveAttribute('lang', 'de');
  await expect(preview(page).getByRole('heading', { level: 2, name: 'Live-Seiten' })).toBeAttached();
});
