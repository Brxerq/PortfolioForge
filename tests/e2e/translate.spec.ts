import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { readTexts } from '../../apps/builder/lib/ai/translate-texts';
import { fakeSays, noSavedSite, open, preview, showPane } from './helpers';

// "Translate the site" with the fake provider: no key, no network. The builder writes each request itself, so
// the test adds the FAKE line on the way: the reply is the texts that were sent, with `words` swapped in.

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];

test.beforeEach(async ({ page }) => {
  await noSavedSite(page);
});

/**
 * Answers every translate request through the fake provider, each text by `answer` (its source text and the
 * request's number, from 1). Returns how many requests went out.
 */
async function fakeTranslator(page: Page, answer: (text: string, n: number) => string, wait?: number) {
  const sent = { count: 0 };
  await page.route('**/api/ai', async (route) => {
    const body = JSON.parse(route.request().postData()!) as { user: string };
    const n = ++sent.count;
    const reply = Object.fromEntries(Object.entries(readTexts(body.user)).map(([k, v]) => [k, answer(v, n)]));
    await route.continue({
      postData: JSON.stringify({
        ...body,
        user: `${body.user}\n${fakeSays({ reply, wait })}`
      })
    });
  });
  return sent;
}
const words = (map: Record<string, string>) => (v: string) => map[v] ?? v;

async function openTranslate(page: Page, isMobile: boolean) {
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page
    .getByRole('complementary', { name: 'Sections' })
    .getByRole('button', { name: 'Translate', exact: true })
    .click();
  const editor = page.getByRole('region', { name: 'Editor' });
  await expect(editor.getByRole('heading', { level: 2, name: 'Translate the site' })).toBeVisible();
  return editor;
}

async function translate(page: Page, isMobile: boolean, language: string, answer: (text: string, n: number) => string) {
  await fakeTranslator(page, answer);
  const editor = await openTranslate(page, isMobile);
  await editor.getByLabel('Translate into').selectOption(language);
  await expect(editor.getByText(/This sends all the text of your site/)).toBeVisible();
  await editor.getByRole('button', { name: 'Translate', exact: true }).click();
  const proposal = editor.getByRole('group', { name: 'Proposed change' });
  // Twelve requests to the fake provider: more than 5 s on a loaded machine.
  await expect(proposal).toBeVisible({ timeout: 20_000 });
  return { editor, proposal };
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`translate the demo to Spanish: one change, Accept, one Undo brings it back, axe ${colorScheme}`, async ({
    page,
    isMobile
  }) => {
    test.slow(); // Twelve requests and an axe run.
    await page.emulateMedia({ colorScheme });
    const { editor, proposal } = await translate(
      page,
      isMobile,
      'es',
      words({
        'Live sites': 'Sitios en vivo',
        'Full-stack developer': 'Desarrollador full-stack'
      })
    );
    await expect(proposal.locator('ins', { hasText: 'Sitios en vivo' })).toBeVisible();
    const axe = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(axe.violations).toEqual([]);
    await proposal.getByRole('button', { name: 'Accept' }).click();
    await expect(editor.getByText('Translated. Undo (Ctrl+Z) takes it back.')).toBeVisible();
    await showPane(page, isMobile, 'Preview');
    const html = preview(page).locator('html');
    await expect(html).toHaveAttribute('lang', 'es');
    await expect(html).toHaveAttribute('dir', 'ltr');
    await expect(preview(page).getByRole('heading', { level: 2, name: 'Sitios en vivo' })).toBeAttached();
    // A section with no title of its own is named in the site's language.
    await expect(preview(page).getByRole('heading', { level: 2, name: 'Experiencia' })).toBeAttached();
    await page.getByRole('button', { name: 'Undo', exact: true }).click();
    await expect(html).toHaveAttribute('lang', 'en');
    await expect(preview(page).getByRole('heading', { level: 2, name: 'Live sites' })).toBeAttached();
    await expect(preview(page).getByRole('heading', { level: 2, name: 'Experience' })).toBeAttached();
  });
}

test('translate to Arabic: the site reads right to left', async ({ page, isMobile }) => {
  const { proposal } = await translate(page, isMobile, 'ar', words({ 'Live sites': 'مواقع حية' }));
  await proposal.getByRole('button', { name: 'Accept' }).click();
  await showPane(page, isMobile, 'Preview');
  const html = preview(page).locator('html');
  await expect(html).toHaveAttribute('lang', 'ar');
  await expect(html).toHaveAttribute('dir', 'rtl');
  await expect(preview(page).getByRole('heading', { level: 2, name: 'مواقع حية' })).toBeAttached();
});

test('another language takes a BCP 47 tag, checked before anything is sent', async ({ page, isMobile }) => {
  const editor = await openTranslate(page, isMobile);
  await editor.getByLabel('Translate into').selectOption('other');
  await editor.getByLabel('Language tag').fill('Portuguese');
  await expect(editor.getByText('Use a tag such as es or pt-BR.')).toBeVisible();
  await expect(editor.getByRole('button', { name: 'Translate', exact: true })).toHaveAttribute('aria-disabled', 'true');
  await editor.getByLabel('Language tag').fill('pt-BR');
  await expect(editor.getByText('Use a tag such as es or pt-BR.')).toHaveCount(0);
  await expect(editor.getByRole('button', { name: 'Translate', exact: true })).toHaveAttribute(
    'aria-disabled',
    'false'
  );
});

test('with no AI connected, Translate opens the AI helper step', async ({ page, isMobile }) => {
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
  const editor = await openTranslate(page, isMobile);
  await expect(editor.getByText('No AI is connected. Translate opens the AI helper step.')).toBeVisible();
  await editor.getByRole('button', { name: 'Translate', exact: true }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'AI helper' })).toBeVisible();
});

test('one Cancel stops every request, and nothing changes', async ({ page, isMobile }) => {
  const sent = await fakeTranslator(page, (v) => v, 5000);
  const editor = await openTranslate(page, isMobile);
  // The site's own language (English) is no target.
  await expect(editor.getByLabel('Translate into').locator('option[value="en"]')).toHaveCount(0);
  await editor.getByLabel('Translate into').selectOption('es');
  await editor.getByRole('button', { name: 'Translate', exact: true }).click();
  await expect(editor.getByText(/Part 1 of \d+/)).toBeVisible();
  await editor.getByRole('button', { name: 'Cancel' }).click();
  await expect(editor.getByRole('button', { name: 'Cancel' })).toHaveCount(0);
  await page.waitForTimeout(1000);
  expect(sent.count).toBe(1);
  await expect(editor.getByRole('group', { name: 'Proposed change' })).toHaveCount(0);
  await expect(editor.getByRole('alert')).toHaveCount(0);
  await expect(preview(page).locator('html')).toHaveAttribute('lang', 'en');
});

test('a translation over its field limit is sent back alone to be shortened', async ({ page, isMobile }) => {
  // The section title takes 120 characters: the first answer is longer, the shortening request gets a short one.
  let first = true;
  const answer = (v: string) => {
    if (v !== 'Live sites') return v;
    if (!first) return 'Sitios en vivo';
    first = false;
    return 'Sitios '.repeat(30);
  };
  const { proposal } = await translate(page, isMobile, 'es', answer);
  await expect(proposal.locator('ins', { hasText: 'Sitios en vivo' })).toBeVisible();
});

test('a translation still over its limit after shortening is refused, named by its place', async ({
  page,
  isMobile
}) => {
  await fakeTranslator(page, (v) => (v === 'Live sites' ? 'Sitios '.repeat(30) : v));
  const editor = await openTranslate(page, isMobile);
  await editor.getByLabel('Translate into').selectOption('es');
  await editor.getByRole('button', { name: 'Translate', exact: true }).click();
  await expect(editor.getByRole('alert')).toContainText('Live sites › Title (at most 120 characters)');
  await expect(editor.getByRole('group', { name: 'Proposed change' })).toHaveCount(0);
});
