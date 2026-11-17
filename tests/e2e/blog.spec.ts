import { expect, test, type Page } from '@playwright/test';
import { fakeSays, noSavedSite, open, preview, showPane } from './helpers';

// The blog section in the builder: a post's body is one box with the post drawn under it, a draft leaves the page,
// and "Edit with AI" works on one post picked in the preview. AI requests go to the fake provider (PF_AI_FAKE=1).

test.beforeEach(async ({ page }) => {
  await noSavedSite(page);
  await page.route('**/api/settings', (route) =>
    route.request().method() === 'GET' ? route.continue() : route.fulfill({ status: 403, json: { error: 'read only' } })
  );
});

/** Adds the blog section with its sample posts. */
async function addBlog(page: Page, isMobile: boolean) {
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page.getByLabel('Add a section').selectOption({ label: 'Blog' });
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await showPane(page, isMobile, 'Preview');
  await expect(preview(page).locator('section#blog [data-pf-item]')).toHaveCount(2);
}

test('a post is written in one box and drawn under it; a draft leaves the page', async ({ page, isMobile }) => {
  await addBlog(page, isMobile);
  await showPane(page, isMobile, 'Edit');
  const items = page.getByRole('group', { name: 'Items' });
  const first = items.locator('details').first();
  await first.locator('summary').first().click();

  // The sample body, each block apart by an empty line, drawn as the page draws it.
  const body = first.getByLabel('Body', { exact: true });
  await expect(body).toHaveValue(/^Shipping is a habit.*\n\n## The list\n\n- The change does one thing\n/);
  const drawn = first.locator('.pf-body-preview');
  await expect(drawn.getByRole('heading', { level: 2, name: 'The list' })).toBeVisible();
  await expect(drawn.locator('pre code')).toHaveText('pnpm lint && pnpm test && pnpm build');

  // Every form, typed. HTML stays the text it is; code keeps its empty line.
  await body.fill(
    [
      'A **bold** start with ==colour== and a [link](https://example.com/a).',
      '## Typed heading',
      '1. one\n2. two',
      '> quoted',
      '```\nfirst\n\n<b>second</b>\n```',
      '<script>alert(1)</script>'
    ].join('\n\n')
  );
  await expect(drawn.getByRole('heading', { level: 2, name: 'Typed heading' })).toBeVisible();
  await expect(drawn.locator('strong')).toHaveText('bold');
  await expect(drawn.locator('.pf-mark')).toHaveText('colour');
  await expect(drawn.getByRole('link', { name: 'link' })).toHaveAttribute('href', 'https://example.com/a');
  await expect(drawn.locator('ol > li')).toHaveText(['one', 'two']);
  await expect(drawn.locator('blockquote')).toHaveText('quoted');
  await expect(drawn.locator('pre code')).toHaveText('first\n\n<b>second</b>');
  await expect(drawn.getByText('<script>alert(1)</script>')).toBeVisible();
  await expect(drawn.locator('script, b')).toHaveCount(0);
  // The text typed stays as typed: an empty line at the end is not cut while writing.
  await body.press('End');
  await body.pressSequentially('\n\nLast');
  await expect(body).toHaveValue(/<\/script>\n\nLast$/);
  await expect(drawn.getByText('Last', { exact: true })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Saved');

  // The title shows on the card; a slug that is no address is refused where it is typed.
  await first.getByRole('textbox', { name: 'Title', exact: true }).fill('A new title');
  await first.getByRole('textbox', { name: 'Address (slug)' }).fill('Not A Slug');
  await expect(first.getByRole('textbox', { name: 'Address (slug)' })).toHaveAttribute('aria-invalid', 'true');
  await first.getByRole('textbox', { name: 'Address (slug)' }).fill('a-new-title');
  await expect(first.getByRole('textbox', { name: 'Address (slug)' })).not.toHaveAttribute('aria-invalid', 'true');
  await showPane(page, isMobile, 'Preview');
  const cards = preview(page).locator('section#blog [data-pf-item]');
  await expect(cards.first()).toContainText('A new title');
  await expect(cards.first().getByRole('link', { name: 'A new title' })).toHaveAttribute(
    'href',
    /\/blog\/a-new-title\/$/
  );

  // A draft is kept in the editor and is not on the page.
  await showPane(page, isMobile, 'Edit');
  await first.getByLabel('Draft (not on the site)').check();
  await showPane(page, isMobile, 'Preview');
  await expect(cards).toHaveCount(1);
  await expect(preview(page).locator('section#blog')).not.toContainText('A new title');
  // The other post keeps its own mark, so a click still picks it.
  await expect(cards.first()).toHaveAttribute('data-pf-item', '1');
});

test('Edit with AI on a post picked in the preview changes only that post', async ({ page, isMobile }) => {
  const sent: string[] = [];
  page.on('request', (r) => {
    if (r.url().endsWith('/api/ai')) sent.push(String(r.postDataJSON()?.user));
  });
  await addBlog(page, isMobile);
  await preview(page)
    .locator('section#blog [data-pf-item="1"]')
    .first()
    .click({ position: { x: 4, y: 4 } });
  // A click on the title picks the post too: the builder has no page for the link to open.
  await preview(page)
    .locator('section#blog [data-pf-item="1"]')
    .getByRole('link', { name: 'Small pages load fast' })
    .click();
  await expect(preview(page).locator('section#blog')).toBeAttached();
  await page
    .getByRole('group', { name: /^Selected: .*item 2/ })
    .getByRole('button', { name: /Edit with AI|Ask AI/ })
    .click();
  await showPane(page, isMobile, 'Edit');
  const ai = page.getByRole('region', { name: 'Editor' }).getByRole('group', { name: /Edit with AI|Ask AI/ });
  const reply = {
    title: 'Light pages load fast',
    slug: 'small-pages',
    date: '2025-12',
    summary: 'Three habits that keep a page light without a rewrite.',
    tags: ['Performance'],
    body: ['A new first line.', '## Why', '- Fewer bytes']
  };
  await ai.getByLabel('What to change').fill(`Rewrite it\n${fakeSays({ reply })}`);
  await ai.getByRole('button', { name: 'Send' }).click();
  await expect.poll(() => sent.length).toBe(1);
  expect(sent[0]).toContain('Small pages load fast');
  expect(sent[0]).not.toContain('What I check before I ship');
  await expect(ai.getByRole('list', { name: 'Changes' })).toContainText('Light pages load fast');
  await ai.getByRole('button', { name: 'Accept' }).click();
  await showPane(page, isMobile, 'Preview');
  const blog = preview(page).locator('section#blog');
  await expect(blog.getByText('Light pages load fast')).toBeAttached();
  await expect(blog.getByText('What I check before I ship')).toBeAttached();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(blog.getByText('Small pages load fast')).toBeAttached();
});
