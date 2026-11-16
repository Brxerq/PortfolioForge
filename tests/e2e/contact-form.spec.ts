import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { themes } from '@portfolioforge/themes';
import { closeWizard, preview } from './helpers';

// The contact form posts to the address in `form.action`, in every theme. The endpoint is answered by
// page.route(): no real service is called.

const ACTION = 'https://forms.example.com/f/demo?access_key=demo-key';

/** The saved demo with a form address and another theme, so the preview draws that theme's contact form. */
async function withForm(page: Page, theme: keyof typeof themes) {
  await page.route('**/api/site', async (route) => {
    if (route.request().method() !== 'GET') return route.continue();
    const { config } = (await (await route.fetch()).json()) as {
      config: { look: object; sections: { kind: string; content: unknown }[] };
    };
    const t = themes[theme]!;
    config.look = { ...config.look, theme, palette: t.palettes[0].id, fonts: t.fonts[0].id, mode: 'light' };
    for (const s of config.sections) if (s.kind === 'contact') s.content = { showForm: true, form: { action: ACTION } };
    return route.fulfill({ json: { config } });
  });
  await page.goto('/');
  if (await page.locator('dialog.pf-wizard[open]').count()) await closeWizard(page);
}

for (const theme of ['classic', 'terminal', 'forge', 'paper', 'studio'] as const) {
  test(`contact form posts to its address in ${theme}`, async ({ page }) => {
    await withForm(page, theme);
    const seen: { url: string; body: string; accept?: string }[] = [];
    await page.route('https://forms.example.com/**', (route) => {
      const r = route.request();
      seen.push({ url: r.url(), body: r.postData() ?? '', accept: r.headers().accept });
      return route.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, json: { ok: true } });
    });
    const frame = preview(page);
    const form = frame.locator('form[data-contact]');
    await form.scrollIntoViewIfNeeded();
    if (theme === 'forge') await frame.getByRole('button', { name: /message/i }).click();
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
    const violations = (await new AxeBuilder({ page }).include('iframe.pf-frame').analyze()).violations;
    expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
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
  await form.locator('input[name="website"]').evaluate((el: HTMLInputElement) => (el.value = 'x'));
  await form.getByRole('button', { name: 'Send message' }).click();
  await expect(form.getByRole('status')).toHaveText('Sent. Thank you.');
  expect(posts).toBe(0);
});
