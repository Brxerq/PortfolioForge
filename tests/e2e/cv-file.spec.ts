import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { noSavedSite, open } from './helpers';

// The assets route takes a real PDF (told by its first bytes) and stores it under its hash name. The builder
// server writes to the scratch site folder of the e2e run (PF_SITE_DIR), never to apps/site.
test('the CV upload takes a real PDF and refuses anything else', async ({ request, baseURL }) => {
  test.skip(test.info().project.name.endsWith('phone'), 'an API check; once is enough');
  const headers = { origin: baseURL! };
  const pdf = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n');
  const ok = await request.post('/api/assets', { data: pdf, headers });
  expect(ok.status()).toBe(200);
  expect(((await ok.json()) as { path: string }).path).toMatch(/^uploads\/[a-f0-9]{16}\.pdf$/);

  // Not a PDF, whatever it is called: it goes the picture way and is refused.
  const text = await request.post('/api/assets', { data: Buffer.from('just some text, not a PDF'), headers });
  expect(text.status()).toBe(415);

  const big = await request.post('/api/assets', { data: Buffer.concat([pdf, Buffer.alloc(5_000_001)]), headers });
  expect(big.status()).toBe(413);
});

test('the Site step has a CV file field that stores the PDF and fills the path', async ({ page }) => {
  test.skip(test.info().project.name.endsWith('phone'), 'a desktop flow');
  await noSavedSite(page);
  await open(page);
  await page.getByRole('button', { name: 'Site', exact: true }).click();
  await page.getByRole('button', { name: /Add CV/i }).click();
  // No file yet: no pattern error, and the acronym keeps its capitals.
  await expect(page.locator('.pf-field:has(input[type="file"]) [role="alert"]')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Remove CV', exact: true })).toBeVisible();
  await page
    .getByLabel('CV file (PDF)')
    .setInputFiles({ name: 'resume.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\n%%EOF\n') });
  await expect(page.getByText(/^uploads\/[a-f0-9]{16}\.pdf$/)).toBeVisible();
  await page
    .getByLabel('CV file (PDF)')
    .setInputFiles({ name: 'x.pdf', mimeType: 'application/pdf', buffer: Buffer.from('PK not a pdf') });
  await expect(page.locator('p[role="alert"]')).toHaveText('Use a PDF under 5 MB');
  const results = await new AxeBuilder({ page })
    .include('.pf-field:has(input[type="file"])')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations).toEqual([]);
});
