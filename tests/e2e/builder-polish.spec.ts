import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { demoConfig } from '@portfolioforge/demo-data';
import { closeWizard, noSavedSite, open, preview, showPane } from './helpers';

test.beforeEach(async ({ page }) => {
  await noSavedSite(page);
});

const axe = async (page: Page) =>
  (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations;

const rail = (page: Page) => page.getByRole('complementary', { name: 'Sections' });
const step = async (page: Page, isMobile: boolean, name: string) => {
  await showPane(page, isMobile, 'Sections');
  await rail(page).getByRole('button', { name, exact: true }).click();
};

/** Records the dialogs a reload raises; Playwright would accept a `beforeunload` one by itself. */
async function reloadAsks(page: Page) {
  const asked: string[] = [];
  const on = (d: import('@playwright/test').Dialog) => (asked.push(d.type()), void d.accept());
  page.on('dialog', on);
  await page.reload();
  page.off('dialog', on);
  return asked.includes('beforeunload');
}

for (const colorScheme of ['light', 'dark'] as const)
  test(`a draft that is not saved lists each problem, and a press opens its field, ${colorScheme}`, async ({
    page,
    isMobile
  }) => {
    await page.emulateMedia({ colorScheme });
    await open(page);
    await showPane(page, isMobile, 'Edit');
    await page.getByRole('region', { name: 'Editor' }).getByRole('textbox', { name: 'Name', exact: true }).fill('');
    await expect(page.getByRole('status').filter({ hasText: 'Not saved' })).toHaveText('Not saved: fix the problems');
    const problems = page.getByRole('list', { name: 'Problems' });
    const name = problems.getByRole('button', { name: 'Profile · Name' });
    await expect(name).toBeVisible();
    expect(await axe(page)).toEqual([]);

    await step(page, isMobile, 'Design');
    await name.click();
    const editor = page.getByRole('region', { name: 'Editor' });
    await expect(editor.getByRole('heading', { level: 2, name: 'Profile' })).toBeVisible();
    await expect(editor.getByRole('textbox', { name: 'Name', exact: true })).toBeFocused();
    await editor.getByRole('textbox', { name: 'Name', exact: true }).fill('Hassaan');
    await expect(problems).toHaveCount(0);
    await expect(page.getByRole('status').filter({ hasText: 'Saved' })).toHaveText('Saved');
  });

test('the preview says it is loading, and a failed one comes back with Try again', async ({ page, isMobile }) => {
  let down = true;
  await page.route('**/preview', async (route) => {
    if (down) return route.fulfill({ status: 500, contentType: 'text/html', body: '<p>down</p>' });
    // Slow enough to see the loading line.
    await new Promise((r) => setTimeout(r, 1500));
    return route.fallback();
  });
  await page.goto('/');
  await closeWizard(page);
  await showPane(page, isMobile, 'Preview');
  const stage = page.getByRole('main');
  await expect(stage.getByRole('alert')).toHaveText('The preview did not load.', { timeout: 15_000 });
  expect(await axe(page)).toEqual([]);

  down = false;
  await stage.getByRole('button', { name: 'Try again' }).click();
  await expect(stage.getByText('Loading the preview…')).toBeVisible();
  await expect(preview(page).getByRole('heading', { level: 1, name: 'Hassaan' })).toBeAttached();
  await expect(stage.getByText('Loading the preview…')).toHaveCount(0);
  await expect(stage.getByRole('alert')).toHaveCount(0);
});

test('leaving asks first while edits are not saved to the site', async ({ page, isMobile }) => {
  // Save to site answers with what was sent, so no other spec's saved site changes.
  await page.route('**/api/site', (route) =>
    route.request().method() === 'PUT'
      ? route.fulfill({ json: { config: route.request().postDataJSON() } })
      : route.fallback()
  );
  await open(page);
  // The demo as it started loses nothing.
  expect(await reloadAsks(page)).toBe(false);

  await showPane(page, isMobile, 'Edit');
  await page
    .getByRole('region', { name: 'Editor' })
    .getByRole('textbox', { name: 'Headline', exact: true })
    .fill('Builds small tools');
  await expect(page.getByRole('status').filter({ hasText: 'Saved' })).toHaveText('Saved');
  expect(await reloadAsks(page)).toBe(true);

  // The draft came back after the reload; once it is in the site, leaving does not ask.
  await page.getByRole('button', { name: 'Save to site' }).click();
  await expect(page.getByText('Saved to apps/site.', { exact: false }).first()).toBeAttached();
  await expect(page.getByRole('status').filter({ hasText: 'Saved' })).toHaveText('Saved');
  expect(await reloadAsks(page)).toBe(false);
});

test('an empty page and an empty list each say so, above their Add action', async ({ page, isMobile }) => {
  await page.route('**/api/site', (route) =>
    route.request().method() === 'GET'
      ? route.fulfill({ json: { config: { ...demoConfig, sections: [] } } })
      : route.fallback()
  );
  await page.goto('/');
  // The demo person is still on the page, so the welcome wizard shows first.
  await closeWizard(page);
  await showPane(page, isMobile, 'Sections');
  await expect(rail(page).getByText('No sections yet.')).toBeVisible();
  await expect(rail(page).getByLabel('Add a section')).toBeVisible();

  await rail(page).getByLabel('Add a section').selectOption('testimonials');
  await rail(page).getByRole('button', { name: 'Add', exact: true }).click();
  await expect(rail(page).getByText('No sections yet.')).toHaveCount(0);
  const list = page.getByRole('region', { name: 'Editor' }).getByRole('group', { name: 'Items' });
  await expect(list.getByText('None yet.')).toBeVisible();
  await list.getByRole('button', { name: /^Add/ }).click();
  await expect(list.getByText('None yet.')).toHaveCount(0);
});

test('a pick in the rail moves focus to the editor heading', async ({ page, isMobile }) => {
  await open(page);
  await showPane(page, isMobile, 'Sections');
  const rail = page.getByRole('complementary', { name: 'Sections' });
  await rail.getByRole('button', { name: 'Hero', exact: true }).press('Enter');
  await expect(
    page.getByRole('region', { name: 'Editor' }).getByRole('heading', { level: 2, name: 'Hero' })
  ).toBeFocused();
  await showPane(page, isMobile, 'Sections');
  await rail.getByRole('button', { name: 'Profile', exact: true }).click();
  await expect(
    page.getByRole('region', { name: 'Editor' }).getByRole('heading', { level: 2, name: 'Profile' })
  ).toBeFocused();
});

test('another step opens at its top, not where the last one was scrolled to', async ({ page, isMobile }) => {
  await open(page);
  const editor = page.getByRole('region', { name: 'Editor' });
  await step(page, isMobile, 'Design');
  await showPane(page, isMobile, 'Edit');
  await editor.evaluate((pane) => pane.scrollTo(0, pane.scrollHeight));
  expect(await editor.evaluate((pane) => pane.scrollTop)).toBeGreaterThan(0);
  await step(page, isMobile, 'Score');
  await expect(editor.getByRole('heading', { level: 2, name: 'Score' })).toBeVisible();
  expect(await editor.evaluate((pane) => pane.scrollTop)).toBe(0);
  // A suggestion still scrolls to its field, further down the form it opens.
  await editor.evaluate((pane) => pane.scrollTo(0, pane.scrollHeight));
  await editor.getByRole('button', { name: 'Add the web address the site will live at.' }).click();
  await expect(editor.getByRole('textbox', { name: 'Web address' })).toBeFocused();
  await expect(editor.getByRole('textbox', { name: 'Web address' })).toBeInViewport();
});
