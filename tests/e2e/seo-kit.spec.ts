import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { noSavedSite, open, showPane } from './helpers';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];

const provider = (ready: boolean) =>
  ready
    ? { id: 'fake', label: 'Fake provider (tests)', kind: 'cli', fields: [], model: 'fake-1', ready: true }
    : {
        id: 'anthropic',
        label: 'Anthropic',
        kind: 'key',
        fields: ['key'],
        model: 'm',
        ready: false,
        message: 'Add your API key first.'
      };

/** Settings with the AI connected or not. Never the shared settings file. */
const settings = (page: Page, ready: boolean) => {
  const p = { baseUrl: '', keyLast4: '', hasKey: false, ...provider(ready) };
  return page.route('**/api/settings', (route) =>
    route.fulfill({
      json: { provider: p.id, model: p.model, baseUrl: '', keyLast4: '', exportDir: '', providers: [p] }
    })
  );
};

/** Width and height of a posted PNG (IHDR) or JPEG (first SOF marker). */
function size(b: Buffer) {
  if (b[0] === 0x89) return { width: b.readUInt32BE(16), height: b.readUInt32BE(20), ext: 'png' };
  for (let i = 2; i < b.length;) {
    const marker = b[i + 1]!;
    if (marker >= 0xc0 && marker <= 0xc3)
      return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5), ext: 'jpg' };
    i += 2 + b.readUInt16BE(i + 2);
  }
  return { width: 0, height: 0, ext: '' };
}

/** Answers uploads without writing a file, and keeps what was sent. */
async function uploads(page: Page) {
  const sent: ReturnType<typeof size>[] = [];
  await page.route('**/api/assets', (route) => {
    const s = size(route.request().postDataBuffer()!);
    sent.push(s);
    const name = `kit${sent.length}`;
    return route.fulfill({ json: { path: `uploads/${name}.${s.ext}`, width: s.width, height: s.height, bytes: 100 } });
  });
  return sent;
}

async function siteStep(page: Page, isMobile: boolean) {
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page.getByRole('button', { name: 'Site', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Search and share' })).toBeVisible();
}

test.beforeEach(({ page }) => noSavedSite(page));

test('site kit: warnings, a favicon and a share image from templates, no AI when none is connected', async ({
  page,
  isMobile
}) => {
  await settings(page, false);
  const sent = await uploads(page);
  await siteStep(page, isMobile);

  const warnings = page.getByRole('list', { name: 'Warnings' });
  await expect(warnings).toContainText('Add the site address');
  await page.getByLabel('Description').first().fill('a '.repeat(90).trim());
  await expect(warnings).toContainText(
    'The description has 179 characters. Search results show about 160; the most allowed is 300.'
  );
  await expect(page.getByRole('button', { name: 'Make with AI' })).toHaveCount(0);

  await page.getByRole('button', { name: 'Use the hexagon site icon' }).click();
  await expect(page.getByText('Set as the site icon.')).toBeVisible();
  expect(sent[0]).toEqual({ width: 256, height: 256, ext: 'png' });
  await expect(page.getByLabel('Favicon')).toHaveValue('kit1');
  // The site icon is decorative: it is named so, and no alt text is asked for.
  await expect(page.getByLabel('Favicon').locator('option:checked')).toHaveText('Upload: Favicon (decorative)');
  const icon = page.locator('.pf-picture').filter({ has: page.getByLabel('Favicon') });
  await expect(icon.getByLabel('Alt text')).toHaveCount(0);
  await expect(icon.getByRole('checkbox', { name: 'Decorative' })).toBeChecked();
  await expect(page.getByRole('button', { name: 'Use the hexagon site icon' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Use the circle site icon' })).toHaveAttribute('aria-pressed', 'false');

  await page.getByRole('button', { name: 'Use the band share image' }).click();
  await expect(page.getByText('Set as the share image.')).toBeVisible();
  expect(sent[1]).toEqual({ width: 1200, height: 630, ext: 'jpg' });
  await expect(page.getByLabel('Social image')).toHaveValue('kit2');
  await expect(page.getByRole('figure', { name: 'Large link card' })).toContainText('Hassaan');

  for (const shape of ['diamond', 'shield', 'ticket']) {
    const button = page.getByRole('button', { name: `Use the ${shape} site icon` });
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(sent.at(-1)).toEqual({ width: 256, height: 256, ext: 'png' });
  }
  for (const template of ['editorial', 'terminal', 'orbit']) {
    const button = page.getByRole('button', { name: `Use the ${template} share image` });
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(sent.at(-1)).toEqual({ width: 1200, height: 630, ext: 'jpg' });
  }

  expect((await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations).toEqual([]);
});

test('site kit: Make with AI shows a cleaned design and saves it only on Accept', async ({ page, isMobile }) => {
  await settings(page, true);
  const sent = await uploads(page);
  let asked = '';
  await page.route('**/api/ai', (route) => {
    asked = (route.request().postDataJSON() as { user: string }).user;
    const svg =
      '<svg viewBox="0 0 256 256" onload="window.pwned=1"><script>window.pwned=1</script>' +
      '<rect width="256" height="256" fill="#2d6a4f"/><image href="https://example.com/x.png"/></svg>';
    return route.fulfill({ json: { result: { svg } } });
  });
  await siteStep(page, isMobile);

  const ai = page.getByRole('group', { name: 'Make a site icon with AI' });
  await expect(ai.getByText('This sends your name and colours to Fake provider (tests).')).toBeVisible();
  await ai.getByRole('button', { name: 'Make with AI' }).click();
  await expect(ai.getByRole('img', { name: 'The site icon from the AI' })).toBeVisible();
  await expect(ai.getByText('Removed from the design: on* attribute, script, image.')).toBeVisible();
  expect(asked).toContain('Hassaan');
  const cleaned = await ai.getByRole('img', { name: 'The site icon from the AI' }).getAttribute('data-svg');
  expect(cleaned).toContain('<rect width="256" height="256" fill="#2d6a4f"/>');
  expect(cleaned).not.toMatch(/script|onload|pwned|<image|example\.com/);
  expect(sent).toEqual([]);
  expect((await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations).toEqual([]);

  await ai.getByRole('button', { name: 'Accept' }).click();
  await expect(page.getByLabel('Favicon')).toHaveValue('kit1');
  // The design goes; focus goes back to Make with AI, not to the page.
  await expect(ai.getByRole('button', { name: 'Make with AI' })).toBeFocused();
  expect(sent[0]).toEqual({ width: 256, height: 256, ext: 'png' });
});
