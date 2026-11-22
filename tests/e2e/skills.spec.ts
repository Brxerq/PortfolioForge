import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { noSavedSite, open, preview, showPane } from './helpers';

// The Score step's "Review with AI" and each suggestion's Fix, with the fake provider: no key, no network.
// Settings are answered here, never written; each AI request goes to the builder's own route with a FAKE line.

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];

const fakeSettings = (page: Page) => {
  const p = {
    id: 'fake',
    label: 'Fake provider (tests)',
    kind: 'cli',
    fields: [],
    model: 'fake-1',
    ready: true,
    baseUrl: '',
    keyLast4: '',
    hasKey: false
  };
  return page.route('**/api/settings', (route) =>
    route.fulfill({
      json: { provider: 'fake', model: 'fake-1', baseUrl: '', keyLast4: '', exportDir: '', providers: [p] }
    })
  );
};

/** The next AI requests get these rules, in order (the last one stays), as a FAKE line added to what is sent. */
const fakeReplies = (page: Page, rules: unknown[]) => {
  const sent: { system: string; user: string }[] = [];
  return page
    .route('**/api/ai', (route) => {
      const body = route.request().postDataJSON() as { system: string; user: string };
      sent.push(body);
      const rule = rules[Math.min(sent.length - 1, rules.length - 1)];
      return route.continue({
        postData: JSON.stringify({ ...body, user: `${body.user}\nFAKE ${JSON.stringify(rule)}` })
      });
    })
    .then(() => sent);
};

const reviewReply = {
  categories: { content: 40, seo: 40, accessibility: 40, design: 40 },
  suggestions: [
    {
      category: 'content',
      message: 'Open your bio with what you do.',
      weight: 3,
      path: 'profile.bio',
      skill: 'rewrite-bio'
    },
    { category: 'accessibility', message: 'Calm the moving parts.', weight: 2, skill: 'fix-accessibility' }
  ]
};
const bio = ['Hassaan builds web apps at Acme Labs, from the first sketch to the last test, and keeps them small.'];

test.beforeEach(async ({ page }) => {
  await noSavedSite(page);
  await fakeSettings(page);
});

async function openScore(page: Page, isMobile: boolean) {
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page
    .getByRole('complementary', { name: 'Sections' })
    .getByRole('button', { name: 'Score', exact: true })
    .click();
  return page.getByRole('region', { name: 'Editor' });
}

const number = async (editor: ReturnType<Page['getByRole']>) =>
  Number(await editor.locator('.pf-score-number').textContent());

for (const colorScheme of ['light', 'dark'] as const) {
  test(`Review with AI shows both parts and the final number, and passes axe, ${colorScheme}`, async ({
    page,
    isMobile
  }) => {
    await page.emulateMedia({ colorScheme });
    const sent = await fakeReplies(page, [{ reply: reviewReply }]);
    const editor = await openScore(page, isMobile);
    // The demo's local parts before rounding: 26.32 (1000/38: a project link and 9 sample texts), 62.5, 100, 100
    // (mean 72.2); mixed with 40: 33.16, 51.25, 70, 70 (mean 56.1).
    expect(await number(editor)).toBe(72);
    const local = 72;
    await expect(editor.getByText('Local checks only')).toBeVisible();
    await expect(
      editor.getByText(/^This sends your whole portfolio \(its text and settings, not the pictures\) to Fake provider/)
    ).toBeVisible();
    await editor.getByRole('button', { name: 'Review with AI' }).click();
    await expect(editor.getByText(`Local checks ${local}, AI review 40`)).toBeVisible();
    await expect(editor.locator('.pf-score-number')).toHaveText('56');
    await expect(editor.getByText('Open your bio with what you do.')).toBeVisible();
    expect(sent).toHaveLength(1);
    expect(sent[0]!.user).not.toMatch(/uploads\/|base64/);
    // The AI part stays while nothing changes: the button cannot ask again.
    await expect(editor.getByRole('button', { name: 'Review with AI' })).toBeDisabled();
    // A Fix opens its panel; axe checks it too.
    await editor.getByRole('button', { name: 'Fix', description: 'Open your bio with what you do.' }).click();
    await expect(editor.getByText(/^This sends your bio and headline to Fake provider/)).toBeVisible();
    const axe = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(axe.violations).toEqual([]);
  });
}

test('a Fix sends its skill, shows the diff, applies on Accept as one Undo step, and rescores', async ({
  page,
  isMobile
}) => {
  const sent = await fakeReplies(page, [{ reply: reviewReply }, { reply: { bio } }]);
  const editor = await openScore(page, isMobile);
  await editor.getByRole('button', { name: 'Review with AI' }).click();
  await expect(editor.getByText(/^Local checks \d+, AI review 40$/)).toBeVisible();
  await editor.getByRole('button', { name: 'Fix', description: 'Open your bio with what you do.' }).click();
  await editor.getByRole('button', { name: 'Rewrite my bio' }).click();
  const changes = editor.getByRole('list', { name: 'Changes' });
  await expect(changes).toContainText(bio[0]!);
  await expect(editor.getByRole('group', { name: 'Proposed change' })).toBeFocused();
  expect(sent[1]!.user).toContain('headline');
  // Reject writes nothing and puts focus back on Fix.
  const fix = editor.getByRole('button', { name: 'Fix', description: 'Open your bio with what you do.' });
  await editor.getByRole('button', { name: 'Reject' }).click();
  await expect(fix).toBeFocused();
  await fix.click();
  await editor.getByRole('button', { name: 'Rewrite my bio' }).click();
  await expect(changes).toContainText(bio[0]!);
  await editor.getByRole('button', { name: 'Accept' }).click();
  // The fixed suggestion goes; the rest of the AI review stays, and Review with AI can ask again for the new page.
  await expect(editor.getByText('Open your bio with what you do.')).toHaveCount(0);
  await expect(editor.getByText(/^Local checks \d+, AI review 40$/)).toBeVisible();
  await expect(editor.getByRole('button', { name: 'Review with AI' })).toBeEnabled();
  await expect(editor.locator('.pf-score-total')).toBeFocused();
  await expect(preview(page).getByText(bio[0]!)).toBeAttached();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(preview(page).getByText(bio[0]!)).toHaveCount(0);
});

test('a reply that does not fit is refused with the reason, and Cancel stops a request', async ({ page, isMobile }) => {
  await fakeReplies(page, [{ reply: { categories: { content: 500 } } }, { wait: 60_000, reply: reviewReply }]);
  const editor = await openScore(page, isMobile);
  const review = editor.getByRole('button', { name: 'Review with AI' });
  await review.click();
  await expect(editor.getByRole('alert')).toContainText('The AI reply does not fit');
  await expect(editor.getByText('Local checks only')).toBeVisible();
  await review.click();
  await editor.getByRole('button', { name: 'Cancel' }).click();
  await expect(review).toBeEnabled();
  await expect(editor.getByText('Local checks only')).toBeVisible();
});

test('with no AI connected, Review and an AI Fix lead to the AI helper step', async ({ page, isMobile }) => {
  const p = {
    id: 'anthropic',
    label: 'Anthropic',
    kind: 'key',
    fields: ['key'],
    model: 'm',
    ready: false,
    message: 'Add your API key first.',
    baseUrl: '',
    keyLast4: '',
    hasKey: false
  };
  // Registered last, so it answers before the connected settings from beforeEach.
  await page.route('**/api/settings', (route) =>
    route.fulfill({ json: { provider: p.id, model: 'm', baseUrl: '', keyLast4: '', exportDir: '', providers: [p] } })
  );
  await open(page);
  // A bio of a few words: its suggestion's fix is an AI rewrite.
  await showPane(page, isMobile, 'Edit');
  const bioList = page.getByRole('group', { name: 'Bio' });
  await bioList
    .getByRole('button', { name: /^Remove/ })
    .nth(1)
    .click();
  await bioList.getByLabel('Bio 1').fill('Hi, I am Hassaan.');
  await showPane(page, isMobile, 'Sections');
  await page
    .getByRole('complementary', { name: 'Sections' })
    .getByRole('button', { name: 'Score', exact: true })
    .click();
  const editor = page.getByRole('region', { name: 'Editor' });
  await expect(editor.getByRole('button', { name: 'Review with AI' })).toHaveCount(0);
  await editor.getByRole('button', { name: 'Fix', description: /^Say a bit more in your bio/ }).click();
  await expect(editor.getByRole('button', { name: 'Rewrite my bio' })).toHaveCount(0);
  await expect(editor.getByRole('button', { name: 'Connect an AI' })).toHaveCount(2);
  await editor.getByRole('button', { name: 'Connect an AI' }).last().click();
  await expect(editor.getByRole('heading', { level: 2, name: 'AI helper' })).toBeFocused();
});

test('a Fix without AI runs at once and says when there is nothing to do', async ({ page, isMobile }) => {
  await fakeReplies(page, [{ reply: reviewReply }]);
  const editor = await openScore(page, isMobile);
  await editor.getByRole('button', { name: 'Review with AI' }).click();
  await editor.getByRole('button', { name: 'Fix', description: 'Calm the moving parts.' }).click();
  // The demo's motion is subtle and nothing moves in the background.
  await expect(editor.getByRole('alert')).toContainText('Nothing moves by itself on your page.');
});
