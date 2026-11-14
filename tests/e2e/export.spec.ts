import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { noSavedSite, open } from './helpers';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];
const DIR = 'C:\\Users\\demo\\portfolio-export';

/** Settings with an export folder. Never the shared settings file. */
const settings = (page: Page) => {
  const p = { id: 'fake', label: 'Fake provider (tests)', kind: 'cli', fields: [], model: 'fake-1', ready: true };
  return page.route('**/api/settings', (route) =>
    route.fulfill({
      json: {
        provider: p.id,
        model: p.model,
        baseUrl: '',
        keyLast4: '',
        exportDir: DIR,
        providers: [{ ...p, baseUrl: '', keyLast4: '', hasKey: false }]
      }
    })
  );
};

/** Answers the save without writing the shared site folder, and keeps the order of calls. */
async function stubs(
  page: Page,
  folder: { problem?: string; fromEnv?: boolean } = {},
  post?: (what: string) => object
) {
  const calls: string[] = [];
  await page.route('**/api/site', async (route) => {
    if (route.request().method() !== 'PUT') return route.fulfill({ status: 404, json: { error: 'none' } });
    calls.push('save');
    return route.fulfill({ json: { config: route.request().postDataJSON() } });
  });
  await page.route('**/api/export', (route) => {
    if (route.request().method() === 'GET') return route.fulfill({ json: { dir: DIR, ...folder } });
    const what = (route.request().postDataJSON() as { what: string }).what;
    calls.push(what);
    return post ? route.fulfill(post(what)) : route.continue();
  });
  return calls;
}

async function openExport(page: Page) {
  await open(page);
  await page.locator('.pf-bar').getByRole('button', { name: 'Export', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Export' });
  await expect(dialog).toBeVisible();
  return dialog;
}

test.beforeEach(async ({ page }) => {
  await noSavedSite(page);
  await settings(page);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the Export dialog shows the folder and its buttons, and passes axe, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await stubs(page);
    const dialog = await openExport(page);
    await expect(dialog.getByLabel('Export folder')).toHaveValue(DIR);
    await expect(dialog.getByText('No web address in Site')).toBeVisible();
    for (const name of ['Export', 'Download zip', 'GitHub README'])
      await expect(dialog.getByRole('button', { name, exact: true })).toBeEnabled();
    const axe = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(axe.violations).toEqual([]);
  });
}

test('Export saves to the site first, then exports, and says where; Escape closes it after', async ({ page }) => {
  const calls = await stubs(page, {}, (what) => ({
    json: { dir: what === 'readme' ? `${DIR}\\github-profile` : DIR, files: 9 }
  }));
  const dialog = await openExport(page);
  await dialog.getByRole('button', { name: 'Export', exact: true }).click();
  await expect(dialog.getByRole('status')).toHaveText(`Exported to ${DIR}. DEPLOY.md in it says how to put it online.`);
  // The buttons were off while it ran: focus went to Cancel, which is Close again now.
  await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
  await dialog.getByRole('button', { name: 'GitHub README' }).click();
  await expect(dialog.getByRole('status')).toContainText(`GitHub README written to ${DIR}\\github-profile.`);
  expect(calls).toEqual(['save', 'site', 'save', 'readme']);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('Download zip gives portfolio-site.zip', async ({ page }) => {
  await stubs(page, {}, () => ({
    body: Buffer.from('PK\u0005\u0006' + '\0'.repeat(18), 'binary'),
    contentType: 'application/zip'
  }));
  const dialog = await openExport(page);
  const download = page.waitForEvent('download');
  await dialog.getByRole('button', { name: 'Download zip' }).click();
  expect((await download).suggestedFilename()).toBe('portfolio-site.zip');
  await expect(dialog.getByRole('status')).toContainText('Zip downloaded.');
});

test('a refused folder shows why, and Export and GitHub README stay off', async ({ page }) => {
  const problem = `Export cannot write to ${DIR}: it is not empty and holds no earlier export (no .portfolioforge-export file). Pick an empty folder.`;
  await stubs(page, { problem });
  const dialog = await openExport(page);
  await expect(dialog.getByText(problem)).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Export', exact: true })).toBeDisabled();
  await expect(dialog.getByRole('button', { name: 'GitHub README' })).toBeDisabled();
  await expect(dialog.getByRole('button', { name: 'Download zip' })).toBeEnabled();
  const axe = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(axe.violations).toEqual([]);
});

test('a folder refused when Export is pressed is not saved over: the draft stays unsaved', async ({ page }) => {
  const problem = 'The export folder was removed.';
  const calls = await stubs(page);
  const dialog = await openExport(page);
  await expect(dialog.getByText('Each button first saves the draft to apps/site')).toBeVisible();
  // The folder changes after the dialog opened: the check right before the save sees it.
  await page.route('**/api/export', (route) =>
    route.request().method() === 'GET' ? route.fulfill({ json: { dir: DIR, problem } }) : route.fallback()
  );
  await dialog.getByRole('button', { name: 'Export', exact: true }).click();
  await expect(dialog.locator('.pf-export-note[role="alert"]')).toHaveText(problem);
  expect(calls).toEqual([]);
});

test('a folder set by PF_EXPORT_DIR is shown as such, with no field or Save folder', async ({ page }) => {
  await stubs(page, { fromEnv: true });
  const dialog = await openExport(page);
  await expect(dialog.getByText(DIR)).toBeVisible();
  await expect(dialog.getByText('Set by PF_EXPORT_DIR', { exact: false })).toBeVisible();
  await expect(dialog.getByLabel('Export folder')).toHaveCount(0);
  await expect(dialog.getByRole('button', { name: 'Save folder' })).toHaveCount(0);
  await expect(dialog.getByRole('button', { name: 'Export', exact: true })).toBeEnabled();
});

test('Save folder keeps focus after it saves', async ({ page }) => {
  await stubs(page);
  // The settings stub answers the save too.
  const dialog = await openExport(page);
  await dialog.getByLabel('Export folder').fill('D:\\elsewhere');
  const save = dialog.getByRole('button', { name: 'Save folder' });
  await save.click();
  await expect(dialog.getByRole('status')).toHaveText('Folder saved.');
  await expect(save).toBeFocused();
});

test('Enter in the folder field saves the folder and keeps the dialog open; Close closes it', async ({ page }) => {
  await stubs(page);
  const dialog = await openExport(page);
  await dialog.getByLabel('Export folder').fill('D:\\elsewhere');
  await dialog.getByLabel('Export folder').press('Enter');
  await expect(dialog.getByRole('status')).toHaveText('Folder saved.');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Close' }).click();
  await expect(dialog).toBeHidden();
});

test('Cancel while the draft is saved stops the export before it starts', async ({ page }) => {
  const calls = await stubs(page);
  let release!: () => void;
  const gate = new Promise<void>((r) => (release = r));
  // Registered last, so it answers the save before the stub does.
  await page.route('**/api/site', async (route) => {
    if (route.request().method() !== 'PUT') return route.fallback();
    await gate;
    return route.fulfill({ json: { config: route.request().postDataJSON() } });
  });
  const dialog = await openExport(page);
  const put = page.waitForRequest((r) => r.url().endsWith('/api/site') && r.method() === 'PUT');
  await dialog.getByRole('button', { name: 'Export', exact: true }).click();
  // The folder is checked again before the save: Cancel once the save is on its way.
  await put;
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  release();
  await expect(dialog.locator('.pf-export-note[role="alert"]')).toHaveText(
    'Export stopped. The draft was saved to apps/site.'
  );
  expect(calls).toEqual([]);
  await expect(dialog.getByRole('button', { name: 'Close' })).toBeVisible();
});

test('a typed folder is used only once saved', async ({ page }) => {
  await stubs(page);
  const dialog = await openExport(page);
  const exportButton = dialog.getByRole('button', { name: 'Export', exact: true });
  await expect(exportButton).toBeEnabled();
  await dialog.getByLabel('Export folder').fill('D:\\elsewhere');
  await expect(exportButton).toBeDisabled();
  await expect(dialog.getByRole('button', { name: 'GitHub README' })).toBeDisabled();
  await expect(dialog.getByText('Press Save folder to export there.')).toBeVisible();
  await dialog.getByLabel('Export folder').fill(DIR);
  await expect(exportButton).toBeEnabled();
});

test('the real route refuses a folder in the repo, and the site build while PF_SITE_DIR is set', async ({ page }) => {
  // The save and the export reach the builder: its site folder is the scratch PF_SITE_DIR, and its export
  // folder (test-results/export) is inside the repo but not in export/, so the real folder rule refuses it.
  await stubs(page);
  await page.route('**/api/site', (route) =>
    route.request().method() === 'PUT' ? route.continue() : route.fulfill({ status: 404, json: { error: 'none' } })
  );
  const dialog = await openExport(page);
  // The export's own note: other alerts (the folder, the site) may show beside it.
  const status = dialog.locator('.pf-export-note[role="alert"]');
  await dialog.getByRole('button', { name: 'Export', exact: true }).click();
  await expect(status).toContainText('it is inside the PortfolioForge repo');
  await expect(status).toHaveAttribute('data-ok', 'false');
  // A zip needs no folder, so it reaches the build, which is refused.
  await dialog.getByRole('button', { name: 'Download zip' }).click();
  await expect(status).toContainText('Export is off while PF_SITE_DIR is set');
});

test('a failed site build shows the last lines of its log under the message', async ({ page }) => {
  const message = 'The site build failed. Run pnpm build:site in a terminal to see why.';
  const tail = 'Error: x is not defined\n    at page.tsx:3';
  await stubs(page, {}, () => ({ status: 500, json: { error: `${message}\n${tail}` } }));
  const dialog = await openExport(page);
  await dialog.getByRole('button', { name: 'Download zip' }).click();
  const note = dialog.locator('.pf-export-note[role="alert"]');
  // In English the note is the whole message the route sent.
  const text = (el: Element) => (el as HTMLElement).innerText;
  await expect.poll(() => note.evaluate(text)).toBe(`${message}\n${tail}`);
  expect(await note.locator('span[lang="en"]').evaluate(text)).toBe(tail);
});
