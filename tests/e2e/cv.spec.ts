import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { fakeSays, noSavedSite, open, preview, showPane } from './helpers';

// "Fill from my CV" and the welcome wizard, with the fake provider: no key, no network. The CV files are the
// invented demo person's (apps/builder/lib/cv/fixtures/make.mjs).

const FIXTURES = path.resolve('apps', 'builder', 'lib', 'cv', 'fixtures');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];
const axe = async (page: Page) => (await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations;

const fill = {
  profile: { name: 'Hassaan', headline: 'Pipe welder at Acme Labs' },
  about: [{ icon: 'tools', text: 'Welding since 2019' }],
  experience: [],
  education: [],
  certifications: [],
  skills: [{ name: 'Forge welding', group: 'Craft' }],
  projects: [],
  testimonials: [],
  openSource: [],
  stats: [],
  services: [],
  publications: []
};

test.beforeEach(async ({ page }) => {
  await noSavedSite(page);
});

/** The wizard's first step, with "Fill from my CV" (the fake provider is connected). */
async function wizardCv(page: Page) {
  await page.goto('/');
  const wizard = page.getByRole('dialog', { name: 'Start your portfolio' });
  const cv = wizard.getByRole('group', { name: 'Fill from my CV' });
  await expect(cv).toBeVisible();
  return { wizard, cv, box: cv.getByLabel('CV text') };
}

/** Picks a file and waits for the builder's own route to answer, however long the first PDF read takes. */
async function pick(page: Page, cv: ReturnType<Page['locator']>, name: string) {
  const answered = page.waitForResponse((r) => r.url().endsWith('/api/cv'), { timeout: 20_000 });
  await cv.getByLabel('CV file').setInputFiles(path.join(FIXTURES, name));
  await answered;
}

test('wizard: PDF and Word files are read on this computer; a scan says to paste the text', async ({ page }) => {
  test.setTimeout(60_000);
  let asked = 0;
  page.on('request', (r) => void (r.url().endsWith('/api/ai') && asked++));
  const { wizard, cv, box } = await wizardCv(page);
  await expect(wizard.getByText('What you type here stays on this computer.')).toBeVisible();
  await expect(cv.getByText(/This sends your CV text to Fake provider.*\. Nothing is sent until/)).toBeVisible();
  await pick(page, cv, 'cv.pdf');
  await expect(box).toHaveValue(/^Hassaan\nFull-stack developer\nhassaan@example\.com/);
  await pick(page, cv, 'cv.docx');
  await expect(box).toHaveValue(/Tools:\tReact & TypeScript$/);
  await pick(page, cv, 'cv-scan.pdf');
  await expect(cv.getByRole('alert')).toContainText('no text in it');
  await expect(cv.getByRole('alert')).toContainText('Paste the text instead.');
  // Nothing went to the AI: only "Read my CV" sends.
  expect(asked).toBe(0);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`wizard: send the CV text, keep some parts, Accept, then pick a theme; passes axe, ${colorScheme}`, async ({
    page,
    isMobile
  }) => {
    test.setTimeout(60_000);
    await page.emulateMedia({ colorScheme });
    const { wizard, cv, box } = await wizardCv(page);
    await box.fill(`Hassaan, pipe welder at Acme Labs, gitlab.com/example\n${fakeSays({ reply: fill })}`);
    await cv.getByRole('button', { name: 'Read my CV' }).click();
    const changes = cv.getByRole('list', { name: 'Changes' });
    await expect(changes).toContainText('Pipe welder at Acme Labs');
    await expect(changes).toContainText('Forge welding');
    await expect(changes).toContainText('Welding since 2019');
    // The links come from the CV text itself, not from the AI.
    await expect(changes).toContainText('https://gitlab.com/example');
    expect(await axe(page)).toEqual([]);
    // Long paths and links in the diff stay inside the dialog, on a phone too.
    if (isMobile) expect(await wizard.evaluate((d) => d.scrollWidth - d.clientWidth)).toBeLessThanOrEqual(0);

    // A part taken out leaves the diff; what is listed is what Accept writes.
    const parts = cv.getByRole('group', { name: 'Parts to fill' });
    await expect(parts.getByRole('checkbox')).toHaveCount(4);
    await parts.getByLabel('Skills').uncheck();
    await expect(changes).not.toContainText('Forge welding');
    await expect(changes).toContainText('Pipe welder at Acme Labs');
    await cv.getByRole('button', { name: 'Accept' }).click();
    await expect(cv.getByText('Applied.')).toBeVisible();
    await expect(wizard.getByLabel('Headline')).toHaveValue('Pipe welder at Acme Labs');

    // Step 2: the theme cards.
    await wizard.getByRole('button', { name: 'Next' }).click();
    const step2 = page.getByRole('dialog', { name: 'Pick a theme' });
    await expect(step2.getByText('Step 2 of 2')).toBeVisible();
    const terminal = step2.getByRole('radio', { name: 'Terminal' });
    await terminal.click();
    await expect(terminal).toHaveAttribute('aria-checked', 'true');
    expect(await axe(page)).toEqual([]);
    await step2.getByRole('button', { name: 'Start' }).click();
    await expect(step2).toBeHidden();
    await expect(preview(page).locator('html')).toHaveAttribute('data-theme', 'terminal');
    await expect(preview(page).getByText('Welding since 2019').first()).toBeAttached();
    await expect(preview(page).getByText('Forge welding')).toHaveCount(0);
  });
}
test('wizard without AI asks name and headline only, and passes axe', async ({ page }) => {
  const provider = {
    id: 'anthropic',
    label: 'Anthropic',
    kind: 'key',
    fields: ['key'],
    model: 'model-1',
    baseUrl: '',
    keyLast4: '',
    hasKey: false,
    ready: false,
    message: 'Add your API key first.'
  };
  await page.route('**/api/settings', (route) =>
    route.fulfill({
      json: { provider: 'anthropic', model: 'model-1', baseUrl: '', keyLast4: '', exportDir: '', providers: [provider] }
    })
  );
  await page.goto('/');
  const wizard = page.getByRole('dialog', { name: 'Start your portfolio' });
  await expect(wizard.getByLabel('Name')).toBeVisible();
  await expect(wizard.getByLabel('Headline')).toBeVisible();
  await expect(wizard.getByText('To fill the page from your CV, connect an AI in the AI helper step.')).toBeVisible();
  await expect(wizard.getByRole('group', { name: 'Fill from my CV' })).toHaveCount(0);
  expect(await axe(page)).toEqual([]);
  // The keyboard goes through it: the name is required for Next, not for Skip.
  await wizard.getByLabel('Name').fill('');
  await wizard.getByRole('button', { name: 'Next' }).click();
  await expect(wizard).toBeVisible();
  await wizard.getByLabel('Name').fill('Hassaan');
  await wizard.getByLabel('Name').press('Enter');
  await expect(page.getByRole('dialog', { name: 'Pick a theme' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog.pf-wizard[open]')).toHaveCount(0);
});

test('Fill from my CV: a reply that does not fit is refused; Accept is one Undo step', async ({ page, isMobile }) => {
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page.getByRole('button', { name: 'AI helper' }).click();
  const cv = page.getByRole('group', { name: 'Fill from my CV' });
  const box = cv.getByLabel('CV text');
  await box.fill(`Hassaan\n${fakeSays({ reply: { ...fill, about: [{ icon: 'nope', text: 'Pipe welder' }] } })}`);
  await cv.getByRole('button', { name: 'Read my CV' }).click();
  await expect(cv.getByRole('alert')).toContainText('about.0.icon');
  await expect(cv.getByRole('list', { name: 'Changes' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Undo' })).toBeDisabled();

  await box.fill(`Hassaan\n${fakeSays({ reply: fill })}`);
  await cv.getByRole('button', { name: 'Read my CV' }).click();
  await cv.getByRole('button', { name: 'Accept' }).click();
  await showPane(page, isMobile, 'Preview');
  await expect(preview(page).getByText('Forge welding').first()).toBeAttached();
  await expect(preview(page).getByText('Welding since 2019').first()).toBeAttached();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(preview(page).getByText('Forge welding')).toHaveCount(0);
  await expect(preview(page).getByText('Welding since 2019')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Undo' })).toBeDisabled();
});
