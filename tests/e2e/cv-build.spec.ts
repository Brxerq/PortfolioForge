import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { FULL_CV, FULL_REPLY } from '../../apps/builder/lib/cv/fixtures/full-cv';
import { fakeSays, noSavedSite, open, preview, showPane } from './helpers';

// The whole portfolio from a CV, with the fake provider: no key, no network. The CV is the invented demo person's.

// The fake's reply rides in the CV text, so a link only the reply has would be in the text too: this reply has
// only the CV's own links (the unit test covers a link the reply made up).
const reply = {
  ...FULL_REPLY,
  projects: FULL_REPLY.projects.map(({ link, ...project }, i) => (i === 0 ? { ...project, link } : project)),
  openSource: FULL_REPLY.openSource.slice(0, 1)
};

test.beforeEach(async ({ page }) => {
  await noSavedSite(page);
});

test('a CV builds the whole page; what it lacks is on the missing list until it is filled', async ({
  page,
  isMobile
}) => {
  test.setTimeout(60_000);
  const rail = page.getByRole('complementary', { name: 'Sections' });
  const editor = page.getByRole('region', { name: 'Editor' });
  const step = async (name: string) => {
    await showPane(page, isMobile, 'Sections');
    await rail.getByRole('button', { name, exact: true }).click();
  };
  await open(page);
  await step('AI helper');
  const cv = page.getByRole('group', { name: 'Fill from my CV' });
  await cv.getByLabel('CV text').fill(`${FULL_CV}\n${fakeSays({ reply })}`);
  await cv.getByRole('button', { name: 'Read my CV' }).click();
  await expect(cv.getByRole('list', { name: 'Changes' })).toContainText('Northwind');
  const parts = cv.getByRole('group', { name: 'Parts to fill' });
  await expect(parts.getByRole('checkbox')).toHaveCount(15);
  await expect(parts.getByLabel('Remove the sample content')).toBeChecked();
  // A phone number is private: it goes on the page only when the person ticks it.
  await expect(parts.getByLabel('Phone number')).not.toBeChecked();
  await cv.getByRole('button', { name: 'Accept' }).click();
  await expect(cv.getByText('Applied.')).toBeVisible();

  // The missing list, right after the fill: what the CV did not have.
  const lacks = [
    'Add your own photo or picture.',
    'Add the web address the site will live at.',
    'Add a link to "Night Shift".',
    '"Clients" is hidden and empty. Add your own and show it, or remove it.',
    '"AI demos" is hidden and empty. Add your own and show it, or remove it.'
  ];
  const missing = editor.getByRole('list', { name: 'Missing from your page' });
  await expect(missing.getByRole('listitem')).toHaveText(lacks);

  // The page shows the CV's facts, and nothing of the demo person.
  await showPane(page, isMobile, 'Preview');
  const site = preview(page);
  for (const fact of [
    'Backend developer',
    'Example City',
    'Northwind',
    'Example Shelter',
    'Example University',
    'Team Award',
    'PostgreSQL',
    'Urdu',
    'Ledger Kit',
    'queue-lite',
    'Hassaan ships calm, careful work.',
    'Years of experience',
    'API reviews',
    'Payments without tears'
  ])
    await expect(site.getByText(fact).first()).toBeAttached();
  for (const demo of ['Acme Labs', 'Initech Studio', 'Globex Works', 'TypeScript', 'Open to new projects'])
    await expect(site.getByText(demo)).toHaveCount(0);

  // An item opens its field; filling it takes the item off the list.
  await showPane(page, isMobile, 'Edit');
  await missing.getByRole('button', { name: lacks[1] }).click();
  await expect(editor.getByLabel('Web address')).toBeFocused();
  await editor.getByLabel('Web address').fill('https://hassaan.example.com');
  await step('Score');
  const rest = lacks.filter((item) => item !== lacks[1]);
  await expect(missing.getByRole('listitem')).toHaveText(rest);
  // Each item is said once: not again under Suggestions.
  await expect(editor.getByText(lacks[2]!)).toHaveCount(1);
  expect(
    (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations
  ).toEqual([]);

  // A hidden, empty section opens too.
  await missing.getByRole('button', { name: lacks[3] }).click();
  await expect(editor.getByRole('heading', { name: 'Clients' })).toBeVisible();

  // The list is made from the draft, so a reload keeps the rest.
  await page.reload();
  await expect(preview(page).getByText('Northwind').first()).toBeAttached();
  await step('Score');
  await expect(missing.getByRole('listitem')).toHaveText(rest);
});

test('the wizard: an item of the missing list closes the wizard and opens its field', async ({ page }) => {
  await page.goto('/');
  const wizard = page.getByRole('dialog', { name: 'Start your portfolio' });
  const cv = wizard.getByRole('group', { name: 'Fill from my CV' });
  await cv.getByLabel('CV text').fill(`${FULL_CV}\n${fakeSays({ reply })}`);
  await cv.getByRole('button', { name: 'Read my CV' }).click();
  await cv.getByRole('button', { name: 'Accept' }).click();
  const missing = cv.getByRole('list', { name: 'Missing from your page' });
  await expect(missing.getByRole('listitem')).toHaveCount(5);
  await missing.getByRole('button', { name: 'Add the web address the site will live at.' }).click();
  await expect(wizard).toBeHidden();
  await expect(page.getByRole('region', { name: 'Editor' }).getByLabel('Web address')).toBeFocused();
});
