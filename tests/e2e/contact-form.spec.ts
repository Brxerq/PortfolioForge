import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { closeWizard, preview, showPane } from './helpers';

// The contact form posts to the address in `form.action`, in every theme. The endpoint is answered by
// page.route(): no real service is called. A press in the form stays in the preview, also on a phone; Forge's
// "message" button outside it opens the Edit pane there, so that test goes back to the Preview pane.

const ACTION = 'https://forms.example.com/f/demo?access_key=demo-key';

/** The saved demo with a form address and another theme, so the preview draws that theme's contact form. */
const PALETTE = { classic: 'default', terminal: 'phosphor', forge: 'ember', paper: 'ivory', studio: 'poster' };

async function withForm(page: Page, theme: keyof typeof PALETTE) {
  await page.route('**/api/site', async (route) => {
    if (route.request().method() !== 'GET') return route.continue();
    const config = JSON.parse(readFileSync('apps/site/portfolio.config.json', 'utf8')) as {
      look: object;
      sections: { kind: string; content: unknown }[];
    };
    config.look = { ...config.look, theme, palette: PALETTE[theme], fonts: 'default', mode: 'light' };
    for (const s of config.sections) if (s.kind === 'contact') s.content = { showForm: true, form: { action: ACTION } };
    return route.fulfill({ json: { config } });
  });
  await page.goto('/');
  // The demo person is still on the page, so the welcome wizard shows once the site is read.
  await closeWizard(page);
}

for (const theme of ['classic', 'terminal', 'forge', 'paper', 'studio'] as const) {
  test(`contact form posts to its address in ${theme}`, async ({ page, isMobile }) => {
    await withForm(page, theme);
    const seen: { url: string; body: string; accept?: string }[] = [];
    await page.route('https://forms.example.com/**', (route) => {
      const r = route.request();
      seen.push({ url: r.url(), body: r.postData() ?? '', accept: r.headers().accept });
      return route.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, json: { ok: true } });
    });
    const frame = preview(page);
    const form = frame.locator('form[data-contact]');
    if (theme === 'forge') {
      await frame.getByRole('button', { name: /message/i }).click();
      await showPane(page, isMobile, 'Preview');
    }
    await form.scrollIntoViewIfNeeded();
    await form.getByLabel('Name', { exact: true }).fill('Ada');
    await form.getByLabel('Email', { exact: true }).fill('ada@example.com');
    await form.getByLabel('Message', { exact: true }).fill('Hello there');
    await form.getByRole('button', { name: 'Send message' }).click();
    await expect(form.getByRole('status')).toHaveText('Sent. Thank you.');
    expect(seen).toHaveLength(1);
    expect(seen[0]!.url).toBe('https://forms.example.com/f/demo');
    expect(seen[0]!.accept).toContain('application/json');
    expect(seen[0]!.body).toContain('demo-key');
    expect(seen[0]!.body).toContain('Hello there');
    expect(seen[0]!.url).not.toContain('Ada');
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .exclude('.pf-theme-thumb iframe')
      .analyze();
    expect(result.violations.map((v) => `${v.id}: ${v.nodes[0]?.html.slice(0, 120)}`)).toEqual([]);
  });
}

test('a failed post says so and offers the mail app', async ({ page }) => {
  await withForm(page, 'classic');
  await page.route('https://forms.example.com/**', (route) => route.abort());
  const form = preview(page).locator('form[data-contact]');
  await form.scrollIntoViewIfNeeded();
  await form.getByLabel('Name', { exact: true }).fill('Ada');
  await form.getByLabel('Email', { exact: true }).fill('ada@example.com');
  await form.getByLabel('Message', { exact: true }).fill('Hi');
  await form.getByRole('button', { name: 'Send message' }).click();
  await expect(form.getByRole('status')).toContainText('Could not send the message.');
  await expect(form.getByRole('link', { name: 'Write by email instead' })).toHaveAttribute('href', /^mailto:/);
});

test('the honeypot pretends success and sends nothing', async ({ page }) => {
  await withForm(page, 'classic');
  let posts = 0;
  await page.route('https://forms.example.com/**', (route) => {
    posts++;
    return route.fulfill({ status: 200, json: { ok: true } });
  });
  const form = preview(page).locator('form[data-contact]');
  await form.scrollIntoViewIfNeeded();
  await form.getByLabel('Name', { exact: true }).fill('Bot');
  await form.getByLabel('Email', { exact: true }).fill('bot@example.com');
  await form.getByLabel('Message', { exact: true }).fill('spam');
  // Hidden from people: a 1 px clipped box, never a field on the page.
  const trap = (await form.locator('input[name="pf_hp_field"]').locator('..').boundingBox())!;
  expect(trap.width * trap.height).toBeLessThanOrEqual(1);
  await form.locator('input[name="pf_hp_field"]').evaluate((el: HTMLInputElement) => (el.value = 'x'));
  await form.getByRole('button', { name: 'Send message' }).click();
  await expect(form.getByRole('status')).toHaveText('Sent. Thank you.');
  expect(posts).toBe(0);
});
