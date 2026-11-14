import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { noSavedSite, open, showPane } from './helpers';

// A 1x1 PNG. Every network answer is stubbed: these tests never reach a real site.
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const HASH = 'abcdef0123456789';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];

/** Answers /api/logo and /api/assets; returns the bodies sent to /api/assets. */
async function stub(page: Page, logo: { status: number; json: unknown }[]) {
  const uploads: number[] = [];
  await page.route('**/api/logo', (route) => route.fulfill(logo.shift() ?? { status: 404, json: { error: 'none' } }));
  await page.route('**/api/assets', async (route) => {
    uploads.push(route.request().postDataBuffer()?.length ?? 0);
    await route.fulfill({ json: { path: `uploads/${HASH}.webp`, width: 1, height: 1, bytes: 60 } });
  });
  return uploads;
}

async function firstJob(page: Page, isMobile: boolean) {
  await showPane(page, isMobile, 'Sections');
  await page
    .getByRole('complementary', { name: 'Sections' })
    .getByRole('button', { name: 'Experience', exact: true })
    .click();
  await showPane(page, isMobile, 'Edit');
  await expect(page.getByRole('heading', { level: 2, name: 'Experience' })).toBeVisible();
  const job = page.getByRole('group', { name: 'Items' }).locator('details').first();
  await job.locator('summary').first().click();
  return job;
}

const FOUND = { status: 200, json: { type: 'image/png', data: PNG, width: 1, height: 1 } };

test.beforeEach(async ({ page }) => noSavedSite(page));

test('Get logo shows only on logo fields; not found says so; a logo is saved only after alt text', async ({
  page,
  isMobile
}) => {
  const uploads = await stub(page, [{ status: 404, json: { error: 'No logo found on example.com' } }, FOUND]);
  await open(page);
  // The first form has picture fields, none of them a logo.
  await showPane(page, isMobile, 'Edit');
  await expect(page.getByLabel('Upload a picture').first()).toBeAttached();
  await expect(page.getByRole('button', { name: 'Get logo' })).toHaveCount(0);
  // The Site form has the site's own logo: no "Get logo" there either.
  await showPane(page, isMobile, 'Sections');
  await page.getByRole('button', { name: 'Site', exact: true }).click();
  await showPane(page, isMobile, 'Edit');
  await expect(page.getByRole('heading', { level: 2, name: 'Site' })).toBeVisible();
  await expect(page.locator('.pf-picture > label', { hasText: /^Logo/ })).toBeAttached();
  await expect(page.getByRole('button', { name: 'Get logo' })).toHaveCount(0);

  const job = await firstJob(page, isMobile);
  const get = job.getByRole('button', { name: 'Get logo' });
  await expect(get).toBeVisible();
  await expect(get).toBeDisabled();
  await job.getByLabel('Domain').fill('example.com');

  await get.click();
  await expect(job.getByRole('alert')).toHaveText('No logo found on example.com. Pick a built-in picture instead.');

  // Enter in the domain runs Get logo too; the alt text field takes the focus.
  await job.getByLabel('Domain').press('Enter');
  await expect(job.getByRole('img', { name: 'The logo found' })).toBeVisible();
  await expect(job.getByLabel('Logo alt text')).toBeFocused();
  const use = job.getByRole('button', { name: 'Use this logo' });
  await expect(use).toBeDisabled();
  expect((await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations).toEqual([]);
  expect(uploads).toEqual([]);

  await job.getByLabel('Logo alt text').fill('Acme Labs logo');
  await use.click();
  await expect.poll(() => uploads.length).toBe(1);
  await expect(job.getByRole('img', { name: 'The logo found' })).toHaveCount(0);
  await expect(get).toBeFocused();
  const select = job.locator('.pf-picture select');
  await expect(select).toHaveValue(HASH);
  await expect(select.locator('option:checked')).toHaveText('Upload: Acme Labs logo');
});

test('a decorative logo is listed without its file name', async ({ page, isMobile }) => {
  const uploads = await stub(page, [FOUND]);
  await open(page);
  const job = await firstJob(page, isMobile);
  await job.getByLabel('Domain').fill('https://example.com/');
  await job.getByRole('button', { name: 'Get logo' }).click();
  await job.getByLabel('Decorative logo').check();
  await job.getByRole('button', { name: 'Use this logo' }).click();
  await expect.poll(() => uploads.length).toBe(1);
  await expect(job.locator('.pf-picture select').locator('option:checked')).toHaveText(
    `Upload: Picture with no description (${HASH.slice(0, 6)})`
  );
});
