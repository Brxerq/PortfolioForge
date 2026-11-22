import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { noSavedSite, open, preview, showPane } from './helpers';

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];
const MINE = '# Only mine\n\nHello from my own README.';

test.beforeEach(async ({ page }) => {
  await noSavedSite(page);
});

async function openReadme(page: Page, isMobile: boolean) {
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page
    .getByRole('complementary', { name: 'Sections' })
    .getByRole('button', { name: 'GitHub README', exact: true })
    .click();
  return page.getByRole('region', { name: 'Editor' });
}

const draft = (page: Page) =>
  page.evaluate(
    () =>
      JSON.parse(localStorage.getItem('pf-builder-config') ?? '{}') as {
        readme?: {
          own?: { bio?: { bio?: string[] } };
          look?: { theme?: string; palette?: unknown };
          markdown?: string;
        };
        profile?: { bio?: string[] };
        look?: { theme?: string };
      }
  );

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the GitHub README step shows the README in the middle, edits its own text apart from the site, and passes axe, ${colorScheme}`, async ({
    page,
    isMobile
  }) => {
    await page.emulateMedia({ colorScheme });
    const editor = await openReadme(page, isMobile);
    // The README takes the middle pane's place of the site preview.
    await showPane(page, isMobile, 'Preview');
    const stage = page.locator('.pf-readme-stage');
    await expect(stage.locator('img').first()).toBeVisible();
    await expect(page.locator('.pf-viewport')).toBeHidden();
    // The whole README scrolls inside the middle pane.
    await expect.poll(() => stage.evaluate((el) => el.scrollHeight > el.clientHeight + 100)).toBe(true);
    await stage.evaluate((el) => el.scrollTo(0, el.scrollHeight));
    await expect.poll(() => stage.evaluate((el) => el.scrollTop > 0)).toBe(true);

    // The bio starts from the page; "Edit for README" makes the README's own copy.
    await showPane(page, isMobile, 'Edit');
    await editor.getByRole('button', { name: 'Edit Bio for the README' }).click();
    await editor.getByRole('textbox', { name: 'Bio 1' }).fill('Only in the README: snake_case, 2 * 3.');
    await showPane(page, isMobile, 'Preview');
    await expect(stage.getByText('Only in the README: snake_case, 2 * 3.')).toBeVisible();
    await expect
      .poll(async () => {
        const c = await draft(page);
        return [c.readme?.own?.bio?.bio?.[0], c.profile?.bio?.[0] === 'Only in the README: snake_case, 2 * 3.'];
      })
      .toEqual(['Only in the README: snake_case, 2 * 3.', false]);

    // The header card draws the README's own name.
    await showPane(page, isMobile, 'Edit');
    await editor.getByRole('button', { name: 'Edit Moving header for the README' }).click();
    await editor.getByRole('textbox', { name: 'Name', exact: true }).fill('Hassaan on GitHub');
    await showPane(page, isMobile, 'Preview');
    await expect(stage.getByRole('img', { name: /^Hassaan on GitHub/ })).toBeVisible();

    const axe = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
    expect(axe.violations).toEqual([]);

    // "Follow my website again" drops the copy; another step brings the site preview back.
    await showPane(page, isMobile, 'Edit');
    await editor.getByRole('button', { name: 'Follow my website again: Bio' }).click();
    await expect(editor.getByRole('button', { name: 'Edit Bio for the README' })).toBeVisible();
    await showPane(page, isMobile, 'Sections');
    await page
      .getByRole('complementary', { name: 'Sections' })
      .getByRole('button', { name: 'Score', exact: true })
      .click();
    await showPane(page, isMobile, 'Preview');
    await expect(stage).toHaveCount(0);
    await expect(preview(page).getByRole('heading', { level: 1, name: 'Hassaan' })).toBeVisible();
  });
}

test('the README takes its own design, and "Same as my website" brings the site design back', async ({
  page,
  isMobile
}) => {
  const editor = await openReadme(page, isMobile);
  const header = page.locator('.pf-readme-file img').first();
  await showPane(page, isMobile, 'Preview');
  await expect(header).toBeVisible();
  const before = await header.getAttribute('src');

  await showPane(page, isMobile, 'Edit');
  await editor.getByRole('button', { name: 'My own design' }).click();
  await editor.getByRole('group', { name: 'Theme' }).getByRole('button', { name: 'Terminal' }).click();
  await expect.poll(async () => (await draft(page)).readme?.look?.theme).toBe('terminal');
  expect((await draft(page)).look?.theme).toBe('classic');
  await showPane(page, isMobile, 'Preview');
  await expect.poll(() => header.getAttribute('src')).not.toBe(before);

  // Own colours on the own design, and the form with them, pass axe.
  await showPane(page, isMobile, 'Edit');
  await editor.getByRole('checkbox', { name: 'Own colours' }).check();
  await expect.poll(async () => typeof (await draft(page)).readme?.look?.palette).toBe('object');
  await editor.getByRole('checkbox', { name: 'Section titles: own colour' }).check();
  await expect(editor.getByLabel('Section titles', { exact: true })).toBeVisible();
  expect((await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()).violations).toEqual([]);

  // Reset puts the blocks back and keeps the own design.
  await editor.getByRole('button', { name: 'Header only' }).click();
  await editor.getByRole('button', { name: 'Reset' }).click();
  await expect.poll(async () => (await draft(page)).readme?.look?.theme).toBe('terminal');

  // Nothing on: the empty line is readable on the README's own page colours, light and dark.
  await editor.getByRole('button', { name: 'Header only' }).click();
  await editor.getByRole('checkbox', { name: 'Moving header' }).uncheck();
  await showPane(page, isMobile, 'Preview');
  await expect(page.locator('.pf-readme-file .pf-empty')).toBeVisible();
  for (const mode of ['Light', 'Dark']) {
    await page.locator('.pf-readme-bar').getByRole('button', { name: mode }).click();
    // The page colour fades in (a CSS transition): axe must read the colour it ends on.
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
    expect((await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()).violations).toEqual([]);
  }
  await showPane(page, isMobile, 'Edit');
  await editor.getByRole('button', { name: 'Reset' }).click();

  await editor.getByRole('button', { name: 'Same as my website' }).click();
  await expect.poll(async () => (await draft(page)).readme?.look).toBeUndefined();
  await showPane(page, isMobile, 'Preview');
  await expect.poll(() => header.getAttribute('src')).toBe(before);
});

test('the Code view shows README.md; edited, it is the README, and the name line can go', async ({
  page,
  isMobile
}) => {
  const editor = await openReadme(page, isMobile);
  const stage = page.locator('.pf-readme-stage');

  // No name line at first: the header card shows the name already. The box adds one.
  await showPane(page, isMobile, 'Preview');
  await expect(stage.locator('.pf-readme-name')).toHaveCount(0);
  await showPane(page, isMobile, 'Edit');
  await editor.getByRole('checkbox', { name: 'Name as a title line' }).check();
  await showPane(page, isMobile, 'Preview');
  await expect(stage.locator('.pf-readme-name')).toHaveText('Hassaan');
  await showPane(page, isMobile, 'Edit');
  await editor.getByRole('checkbox', { name: 'Name as a title line' }).uncheck();
  await showPane(page, isMobile, 'Preview');
  await expect(stage.locator('.pf-readme-name')).toHaveCount(0);

  // The accent bar on the header card can go too.
  const header = stage.locator('.pf-readme-file img').first();
  const withBar = await header.getAttribute('src');
  await showPane(page, isMobile, 'Edit');
  await editor.getByRole('checkbox', { name: 'Accent bar' }).uncheck();
  await expect.poll(async () => ((await draft(page)).readme as { bar?: boolean })?.bar).toBe(false);
  await showPane(page, isMobile, 'Preview');
  await expect.poll(() => header.getAttribute('src')).not.toBe(withBar);

  await stage.getByRole('button', { name: 'Code', exact: true }).click();
  await expect(stage.getByRole('region', { name: 'README.md' }).locator('pre')).toContainText('cards/header-light.svg');
  expect((await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()).violations).toEqual([]);

  await stage.getByRole('button', { name: 'Edit the code' }).click();
  const code = stage.getByRole('textbox', { name: 'README.md' });
  await code.fill(MINE);
  await expect.poll(async () => (await draft(page)).readme?.markdown).toBe(MINE);
  expect((await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()).violations).toEqual([]);
  await stage.getByRole('button', { name: 'Preview', exact: true }).click();
  await expect(stage.locator('.pf-readme-name')).toHaveText('Only mine');
  await expect(stage.getByText('Hello from my own README.')).toBeVisible();
  await expect(stage.locator('.pf-readme-file img')).toHaveCount(0);
  await showPane(page, isMobile, 'Edit');
  await expect(editor.getByText('Your own README.md is in use')).toBeVisible();
  // Reset is for the blocks: the own code stays.
  await editor.getByRole('button', { name: 'Reset' }).click();
  await expect.poll(async () => (await draft(page)).readme?.markdown).toBe(MINE);

  await showPane(page, isMobile, 'Preview');
  await stage.getByRole('button', { name: 'Code', exact: true }).click();
  await stage.getByRole('button', { name: 'Use my blocks again' }).click();
  await expect.poll(async () => (await draft(page)).readme?.markdown).toBeUndefined();
});
