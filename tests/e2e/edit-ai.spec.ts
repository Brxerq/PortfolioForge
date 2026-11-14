import { expect, test } from '@playwright/test';
import { demoConfig } from '@portfolioforge/demo-data';
import { fakeSays, noSavedSite, open, preview, showPane } from './helpers';

// "Edit with AI" on one item picked in the preview: only that item is sent and changed. Every request goes to the
// fake provider (PF_AI_FAKE=1): no key, no network.

const projects = demoConfig.sections.find((s) => s.kind === 'projects')!;
const [first, second] = (projects.content as { items: { id: string; title: string }[] }).items;

test.beforeEach(async ({ page }) => {
  await noSavedSite(page);
  await page.route('**/api/settings', (route) =>
    route.request().method() === 'GET' ? route.continue() : route.fulfill({ status: 403, json: { error: 'read only' } })
  );
});

test('Edit with AI on a project picked in the preview changes only that project, with ticks and one Undo', async ({
  page,
  isMobile
}) => {
  const sent: string[] = [];
  page.on('request', (r) => {
    if (r.url().endsWith('/api/ai')) sent.push(String(r.postDataJSON()?.user));
  });
  await open(page);
  await showPane(page, isMobile, 'Preview');
  await preview(page)
    .locator(`#${projects.id} [data-pf-item="1"]`)
    .first()
    .click({ position: { x: 4, y: 4 } });
  await page
    .getByRole('group', { name: /^Selected: .*item 2/ })
    .getByRole('button', { name: /Edit with AI|Ask AI/ })
    .click();
  await showPane(page, isMobile, 'Edit');
  const ai = page.getByRole('region', { name: 'Editor' }).getByRole('group', { name: /Edit with AI|Ask AI/ });
  await expect(ai.getByText(/This sends this item of the section and your instruction/)).toBeVisible();
  const project = (projects.content as { items: Record<string, unknown>[] }).items[1]!;
  const reply = { ...project, title: 'Pulse', role: 'Build' };
  await ai.getByLabel('What to change').fill(`Shorter\n${fakeSays({ reply })}`);
  await ai.getByRole('button', { name: 'Send' }).click();
  // Only the picked project went out.
  await expect.poll(() => sent.length).toBe(1);
  expect(sent[0]).toContain(second!.title);
  expect(sent[0]).not.toContain(first!.title);
  // Two changes, grouped under the project; untick the role, so only the title is written.
  const list = ai.getByRole('list', { name: 'Changes' });
  await expect(list).toContainText('Pulse');
  await list.getByRole('checkbox', { name: /Role/ }).uncheck();
  await ai.getByRole('button', { name: 'Accept' }).click();
  await showPane(page, isMobile, 'Preview');
  await expect(preview(page).getByText('Pulse', { exact: true }).first()).toBeAttached();
  await expect(preview(page).getByText(first!.title).first()).toBeAttached();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(preview(page).getByText(second!.title).first()).toBeAttached();
  await expect(page.getByRole('button', { name: 'Undo' })).toBeDisabled();
});

test('Edit with AI: a follow-up sends the last proposal and the feedback; the wait shows its seconds', async ({
  page,
  isMobile
}) => {
  const sent: string[] = [];
  page.on('request', (r) => {
    if (r.url().endsWith('/api/ai')) sent.push(String(r.postDataJSON()?.user));
  });
  await open(page);
  await showPane(page, isMobile, 'Preview');
  await preview(page)
    .locator(`#${projects.id} [data-pf-item="0"]`)
    .first()
    .click({ position: { x: 4, y: 4 } });
  await page
    .getByRole('group', { name: /^Selected: .*item 1/ })
    .getByRole('button', { name: /Edit with AI|Ask AI/ })
    .click();
  await showPane(page, isMobile, 'Edit');
  const ai = page.getByRole('region', { name: 'Editor' }).getByRole('group', { name: /Edit with AI|Ask AI/ });
  const project = (projects.content as { items: Record<string, unknown>[] }).items[0]!;
  await ai.getByLabel('What to change').fill(`Shorter\n${fakeSays({ reply: { ...project, title: 'One' } })}`);
  await ai.getByRole('button', { name: 'Send' }).click();
  await expect(ai.getByRole('list', { name: 'Changes' })).toContainText('One');
  await ai
    .getByLabel('Change this proposal')
    .fill(`More formal\n${fakeSays({ wait: 1500, reply: { ...project, title: 'Two' } })}`);
  await ai.getByRole('button', { name: 'Revise' }).click();
  // Beside Revise (and Send): the wait in seconds, and its own Cancel.
  await expect(ai.getByText(/^\d+ s$/).first()).toBeVisible();
  await expect(ai.getByRole('button', { name: 'Cancel' })).toHaveCount(2);
  await expect(ai.getByRole('list', { name: 'Changes' })).toContainText('Two');
  expect(sent[1]).toMatch(/Your last proposal:[\s\S]*"title":"One"[\s\S]*The person's feedback on it:\nMore formal/);
});
