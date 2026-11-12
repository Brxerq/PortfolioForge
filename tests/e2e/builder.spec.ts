import fs from 'node:fs';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// The builder starts from apps/site when it has no draft, and all tests share one scratch folder,
// so every test but the save test sees "no saved site" and starts from the demo.
test.beforeEach(async ({ page }, info) => {
  if (info.title.startsWith('save to site')) return;
  await page.route('**/api/site', (route) =>
    route.request().method() === 'GET' ? route.fulfill({ status: 404, json: { error: 'none' } }) : route.continue()
  );
});

const preview = (page: Page) => page.frameLocator('iframe[title="Preview of your portfolio"]');

async function open(page: Page) {
  await page.goto('/');
  await expect(page.getByRole('dialog', { name: 'Start your portfolio' })).toBeVisible();
  await page.getByRole('button', { name: 'Skip' }).click();
  await expect(preview(page).getByRole('heading', { level: 1, name: 'Hassaan' })).toBeAttached();
}

/** On a phone only one pane shows at a time. */
async function showPane(page: Page, isMobile: boolean, name: 'Sections' | 'Preview' | 'Edit') {
  if (isMobile) await page.getByRole('navigation', { name: 'Panels' }).getByRole('button', { name }).click();
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`builder passes axe, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/');
    const wizard = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(wizard.violations).toEqual([]);
    await page.getByRole('button', { name: 'Skip' }).click();
    await expect(preview(page).locator('.pf-section').first()).toBeAttached();
    const shell = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(shell.violations).toEqual([]);
  });
}

// The builder's own switch overrides the device setting; check both forced modes too.
for (const mode of ['light', 'dark'] as const) {
  test(`builder passes axe with colours forced ${mode}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: mode === 'light' ? 'dark' : 'light' });
    await open(page);
    await page.getByRole('button', { name: `Builder colours: ${mode}` }).click();
    await expect(page.locator('html')).toHaveAttribute('data-mode', mode);
    // Buttons fade to the new colours; axe must not read them halfway.
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
    const shell = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(shell.violations).toEqual([]);
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-mode', mode);
  });
}

test('no part of the builder is wider than its pane', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Desktop widths only.');
  await open(page);
  await page.getByLabel('Add a section').selectOption({ label: 'Custom section' });
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  const steps = page.getByRole('complementary', { name: 'Sections' }).locator('button.pf-step');
  for (const width of [1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    for (let i = 0; i < (await steps.count()); i++) {
      await steps.nth(i).click();
      const sizes = await page.evaluate(() => {
        const pane = document.querySelector('.pf-inspector')!;
        const doc = document.documentElement;
        // Also catch content clipped by an inner box: no visible child may end past the pane's right edge.
        const right = pane.getBoundingClientRect().right + 1;
        const past = [...pane.querySelectorAll('*')].filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 1 && r.right > right;
        }).length;
        return { doc: doc.scrollWidth - doc.clientWidth, pane: pane.scrollWidth - pane.clientWidth, past };
      });
      expect(sizes, `width ${width}, step ${i}`).toEqual({ doc: 0, pane: 0, past: 0 });
    }
  }
});

test('click the hero, edit it live, and keep it after reload', async ({ page, isMobile }) => {
  await open(page);
  await preview(page).locator('section[data-kind="hero"]').click();
  await expect(page.getByRole('heading', { level: 2, name: 'Hero' })).toBeVisible();
  await page.getByRole('group', { name: 'Button 1' }).getByLabel('Label').fill('View projects');
  // Role queries skip hidden content, and on a phone the preview hides while editing.
  await showPane(page, isMobile, 'Preview');
  await expect(preview(page).getByRole('link', { name: 'View projects' })).toBeAttached();
  await expect(page.getByRole('status')).toHaveText('Saved');

  await page.reload();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(preview(page).getByRole('link', { name: 'View projects' })).toBeAttached();
  await showPane(page, isMobile, 'Edit');
  await expect(page.getByLabel('Name')).toHaveValue('Hassaan');
});

test('an invalid edit is shown, not saved, and can be undone', async ({ page, isMobile }) => {
  await open(page);
  await showPane(page, isMobile, 'Edit');
  const name = page.getByLabel('Name');
  await name.fill('');
  await expect(page.getByRole('status')).toHaveText('Not saved: fix the problems');
  await expect(name).toHaveAttribute('aria-invalid', 'true');
  // The preview keeps the last valid page.
  await showPane(page, isMobile, 'Preview');
  await expect(preview(page).getByRole('heading', { level: 1, name: 'Hassaan' })).toBeAttached();
  await page.getByRole('button', { name: 'Undo' }).click();
  await showPane(page, isMobile, 'Edit');
  await expect(name).toHaveValue('Hassaan');
  await expect(page.getByRole('status')).toHaveText('Saved');
});

test('every section has a form: edit a job in the list', async ({ page, isMobile }) => {
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page
    .getByRole('complementary', { name: 'Sections' })
    .getByRole('button', { name: 'Experience', exact: true })
    .click();
  await expect(page.getByRole('heading', { level: 2, name: 'Experience' })).toBeVisible();
  const jobs = page.getByRole('group', { name: 'Items' });
  await jobs.locator('summary').first().click();
  await jobs.getByLabel('Company').first().fill('Zeta Works');
  await showPane(page, isMobile, 'Preview');
  await expect(preview(page).getByText('Zeta Works').first()).toBeAttached();
  await expect(page.getByRole('status')).toHaveText('Saved');
});

test('drag a section to a new place', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones use the arrow buttons.');
  await open(page);
  const list = page.locator('.pf-section-list li');
  const firstText = await list.first().textContent();
  await list.first().dragTo(list.nth(3));
  await expect(list.nth(3)).toHaveText(firstText!);
  await expect(preview(page).locator('section.pf-section').nth(3)).toHaveAttribute('data-kind', 'hero');
});

test('add a section, remove it, and turn on grid lines', async ({ page, isMobile }) => {
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page.getByLabel('Add a section').selectOption({ label: 'Experience' });
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await showPane(page, isMobile, 'Preview');
  await expect(preview(page).locator('section#experience-2')).toBeAttached();
  await showPane(page, isMobile, 'Edit');
  await page.getByRole('button', { name: 'Remove section' }).click();
  await expect(preview(page).locator('section#experience-2')).toHaveCount(0);

  await showPane(page, isMobile, 'Sections');
  await page.getByRole('button', { name: 'Design', exact: true }).click();
  await page.getByLabel('Pattern').selectOption('lines');
  await expect(preview(page).locator('.pf-grid-lines')).toBeAttached();
  await expect(page.getByRole('status')).toHaveText('Saved');
});

test('hide a section from the list', async ({ page, isMobile }) => {
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page.getByRole('checkbox', { name: 'Show Hero' }).uncheck();
  await expect(preview(page).locator('section[data-kind="hero"]')).toHaveCount(0);
  await page.keyboard.press('Control+Z');
  await expect(preview(page).locator('section[data-kind="hero"]')).toHaveCount(1);
});

const FIXTURE = path.resolve('test-results', 'site-fixture');

test('save to site writes a checked config and load reads it back', async ({ page, request, isMobile }, info) => {
  // One scratch folder is shared, so only one project may write to it.
  test.skip(info.project.name !== 'builder-desktop', 'shares one scratch folder');
  fs.rmSync(FIXTURE, { recursive: true, force: true });
  // The real apps/site holds a config, so a 200 here would mean the server aims at the wrong folder.
  expect((await request.get('/api/site')).status()).toBe(404);
  // Other pages cannot write: no Origin, no write.
  expect((await request.put('/api/site', { data: {} })).status()).toBe(403);

  await open(page);
  await showPane(page, isMobile, 'Edit');
  await page.getByLabel('Name').fill('Hassaan Test');
  await expect(page.getByRole('status')).toHaveText('Saved');
  await page.getByRole('button', { name: 'Save to site' }).click();
  await expect(page.getByRole('status')).toHaveText('Saved');
  await expect.poll(() => fs.existsSync(path.join(FIXTURE, 'portfolio.config.json'))).toBe(true);
  expect(fs.readFileSync(path.join(FIXTURE, 'portfolio.config.json'), 'utf8')).toContain('"Hassaan Test"');

  await page.getByLabel('Name').fill('Changed again');
  await page.getByRole('button', { name: 'Load from site' }).click();
  await expect(page.getByLabel('Name')).toHaveValue('Hassaan Test');
  await page.getByRole('button', { name: 'Dismiss' }).click();
  await expect(page.getByRole('button', { name: 'Dismiss' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByLabel('Name')).toHaveValue('Changed again');

  // Upload an avatar. The page needs alt text before it can save.
  const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  await page.getByLabel('Upload a picture').setInputFiles({
    name: 'me.png',
    mimeType: 'image/png',
    buffer: Buffer.from(PNG, 'base64')
  });
  const alt = page.getByLabel('Alt text');
  await expect(alt).toBeFocused();
  await expect(page.getByRole('status')).toHaveText('Not saved: fix the problems');
  await expect(alt).toHaveAttribute('aria-invalid', 'true');
  await alt.fill('A red dot');
  await expect(page.getByRole('status')).toHaveText('Saved');
  await page.getByRole('button', { name: 'Save to site' }).click();
  const uploads = path.join(FIXTURE, 'public', 'uploads');
  await expect.poll(() => (fs.existsSync(uploads) ? fs.readdirSync(uploads).length : 0)).toBe(1);
  const file = fs.readdirSync(uploads)[0]!;
  expect(file).toMatch(/^[a-f0-9]{16}\.webp$/);
  const saved = () => fs.readFileSync(path.join(FIXTURE, 'portfolio.config.json'), 'utf8');
  await expect.poll(saved).toContain(`uploads/${file}`);
  // The builder serves the upload with a type decided from its bytes.
  const served = await request.get(`/uploads/${file}`);
  expect(served.headers()['content-type']).toBe('image/webp');
  expect((await request.get('/uploads/not-a-real-name.webp')).status()).toBe(404);

  // A picture the page stops using does not stay in the folder.
  await page.getByLabel('Avatar').selectOption('');
  await page.getByRole('button', { name: 'Save to site' }).click();
  await expect.poll(saved).not.toContain('uploads/');
  await expect.poll(() => fs.readdirSync(uploads).length).toBe(0);

  // A browser with no draft starts from the saved site, so a first Save cannot overwrite it with the demo.
  await page.evaluate(() => (localStorage.clear(), sessionStorage.clear()));
  await page.reload();
  await showPane(page, isMobile, 'Edit');
  await expect(page.getByLabel('Name')).toHaveValue('Changed again');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('font and width change the page, and the Site step and social links are editable', async ({ page, isMobile }) => {
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page.getByRole('button', { name: 'Design', exact: true }).click();
  await page.getByLabel('Font').selectOption('serif');
  await expect(preview(page).locator('html')).toHaveAttribute('data-fonts', 'serif');
  await page.getByLabel('Page width').selectOption('wide');
  await expect
    .poll(() =>
      preview(page)
        .locator('html')
        .evaluate((h) => getComputedStyle(h).getPropertyValue('--content-width'))
    )
    .toBe('64rem');

  await showPane(page, isMobile, 'Sections');
  await page.getByRole('button', { name: 'Site', exact: true }).click();
  await page.getByLabel('Title').first().fill('My new site');
  await expect(page.getByRole('status')).toHaveText('Saved');
  // The site icon must be a file, so built-in pictures are not offered.
  await expect(page.getByLabel('Favicon').getByRole('option', { name: 'Pixel dev' })).toHaveCount(0);

  await showPane(page, isMobile, 'Sections');
  await page.getByRole('button', { name: 'Social links' }).first().click();
  await expect(page.getByRole('button', { name: /Add to socials/i })).toBeVisible();

  await showPane(page, isMobile, 'Sections');
  await page.getByLabel('Add a section').selectOption({ label: 'Custom section' });
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await showPane(page, isMobile, 'Preview');
  await expect(preview(page).locator('section#custom')).toBeAttached();
  await expect(preview(page).getByText('Write your own text here.')).toBeAttached();
});
