import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { noSavedSite, open, showPane } from './helpers';

// The AI helper's connect screen: Claude, Codex or an API key. All specs share one settings file, so every
// test here answers /api/settings and /api/ai/models itself: nothing is written, no program runs, no network.

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];

type Provider = {
  id: string;
  label: string;
  kind: 'cli' | 'key';
  fields: string[];
  presets?: { label: string; baseUrl: string }[];
  model: string;
  baseUrl: string;
  keyLast4: string;
  hasKey: boolean;
  canConnect?: boolean;
  ready: boolean;
  message?: string;
};

const PROVIDERS: Provider[] = [
  { id: 'claude', label: 'Claude', kind: 'cli', fields: [], canConnect: true },
  { id: 'codex', label: 'Codex', kind: 'cli', fields: [], canConnect: true },
  { id: 'anthropic', label: 'Anthropic', kind: 'key', fields: ['key'] },
  {
    id: 'openai-compatible',
    label: 'OpenAI-compatible API',
    kind: 'key',
    fields: ['baseUrl', 'key'],
    presets: [{ label: 'Ollama (this computer)', baseUrl: 'http://localhost:11434/v1' }]
  }
].map((p) => ({ model: '', baseUrl: '', keyLast4: '', hasKey: false, ready: false, ...p }) as Provider);

/**
 * Answers /api/settings like the builder would, from memory. `connect` says how a Connect check ends.
 * Returns every save the page sent.
 */
async function fakeSettings(page: Page, connect: { error?: string } = {}) {
  let current = 'claude';
  const list = PROVIDERS.map((p) => ({ ...p }));
  const reply = () => {
    const p = list.find((x) => x.id === current)!;
    return {
      provider: current,
      model: p.model,
      baseUrl: p.baseUrl,
      keyLast4: p.keyLast4,
      exportDir: '',
      providers: list
    };
  };
  const saves: Record<string, unknown>[] = [];
  await page.route('**/api/settings', async (route) => {
    if (route.request().method() === 'GET') return route.fulfill({ json: reply() });
    const body = route.request().postDataJSON() as Record<string, unknown>;
    saves.push(body);
    if (typeof body.provider === 'string') current = body.provider;
    const p = list.find((x) => x.id === current)!;
    if (body.connect) {
      if (connect.error) return route.fulfill({ status: 400, json: { error: connect.error } });
      p.ready = true;
    }
    if (body.disconnect) Object.assign(p, { ready: false, hasKey: false, keyLast4: '' });
    if (typeof body.model === 'string') p.model = body.model;
    if (typeof body.baseUrl === 'string') p.baseUrl = body.baseUrl;
    if (typeof body.key === 'string' && body.key) Object.assign(p, { hasKey: true, keyLast4: body.key.slice(-4) });
    if (p.kind === 'key') p.ready = p.hasKey && !!p.model;
    await route.fulfill({ json: reply() });
  });
  return saves;
}

/** Answers /api/ai/models with `answer` and records each ask. */
async function fakeModels(page: Page, answer: { models?: string[]; error?: string; status?: number }) {
  const asks: Record<string, unknown>[] = [];
  await page.route('**/api/ai/models', async (route) => {
    asks.push(route.request().postDataJSON());
    await route.fulfill({
      status: answer.status ?? 200,
      json: answer.error ? { error: answer.error } : { models: answer.models }
    });
  });
  return asks;
}

async function openHelper(page: Page, isMobile: boolean) {
  await open(page);
  await showPane(page, isMobile, 'Sections');
  await page.getByRole('complementary', { name: 'Sections' }).getByRole('button', { name: 'AI helper' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'AI helper' })).toBeVisible();
  return page.locator('.pf-ai-settings').first();
}

const axe = async (page: Page) =>
  expect((await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations).toEqual([]);

test.beforeEach(({ page }) => noSavedSite(page));

for (const colorScheme of ['light', 'dark'] as const)
  test(`Claude: not connected, and a Connect that fails says why; axe, ${colorScheme}`, async ({ page, isMobile }) => {
    // Near the 30 s default alone (axe on a full builder); under load it went past it. Behaviour is unchanged.
    test.setTimeout(60_000);
    await page.emulateMedia({ colorScheme });
    const saves = await fakeSettings(page, {
      error: 'Claude is not signed in. Run claude in a terminal and sign in, then press Connect again.'
    });
    const ai = await openHelper(page, isMobile);
    const choices = ai.getByRole('group', { name: 'Connect with' });
    await expect(choices.getByRole('button', { name: 'Claude' })).toHaveAttribute('aria-pressed', 'true');
    await expect(choices.getByRole('button', { name: 'Codex' })).toHaveAttribute('aria-pressed', 'false');
    await expect(choices.getByRole('button', { name: 'API key' })).toBeVisible();
    await expect(ai.getByText('Not connected: Claude')).toBeVisible();
    await expect(ai.getByRole('button', { name: 'Disconnect' })).toHaveCount(0);
    await axe(page);
    // The error state: the check's own words.
    await ai.getByRole('button', { name: 'Connect', exact: true }).click();
    await expect(ai.getByRole('alert')).toHaveText(/Claude is not signed in. Run claude in a terminal/);
    expect(saves).toEqual([{ provider: 'claude', connect: true }]);
    await expect(ai.getByText('Not connected: Claude')).toBeVisible();
    await axe(page);
  });

test('Codex connects by keyboard, shows it is connected, and Disconnect takes it back', async ({ page, isMobile }) => {
  const saves = await fakeSettings(page);
  const ai = await openHelper(page, isMobile);
  await ai.getByRole('button', { name: 'Codex' }).focus();
  await page.keyboard.press('Enter');
  await expect(ai.getByText('Not connected: Codex')).toBeVisible();
  await ai.getByRole('button', { name: 'Connect', exact: true }).press('Enter');
  await expect(ai.getByText('Connected: Codex')).toBeVisible();
  // The Connect button is gone; focus is on the line that says so, not lost.
  await expect(ai.getByText('Connected: Codex')).toBeFocused();
  await expect(ai.getByRole('status')).toHaveText('Codex is connected.');
  // Connected, the screen folds: the choices, the line, the model, Disconnect and "Connection settings", which opens
  // the rest. The other choices stay in view, so another provider is one press away.
  const change = ai.getByRole('button', { name: 'Connection settings' });
  const choices = ai.getByRole('group', { name: 'Connect with' });
  await expect(choices.getByRole('button', { name: 'Codex' })).toHaveAttribute('aria-pressed', 'true');
  await expect(choices.getByRole('button', { name: 'Claude' })).toBeVisible();
  await expect(choices.getByRole('button', { name: 'API key' })).toBeVisible();
  await expect(ai.getByText(/Uses the Codex program/)).toHaveCount(0);
  await expect(ai.getByLabel('Model', { exact: true })).toHaveValue('');
  await axe(page);
  await change.click();
  await expect(change).toHaveAttribute('aria-expanded', 'true');
  await expect(change).toBeFocused();
  await expect(ai.getByText(/Uses the Codex program/)).toBeVisible();
  await change.click();
  await expect(ai.getByText(/Uses the Codex program/)).toHaveCount(0);
  // Switching while one is connected: one press, and focus stays on the pressed choice.
  await choices.getByRole('button', { name: 'Claude' }).click();
  await expect(ai.getByText('Not connected: Claude')).toBeVisible();
  await expect(choices.getByRole('button', { name: 'Claude' })).toBeFocused();
  await choices.getByRole('button', { name: 'Codex' }).click();
  await expect(ai.getByText('Connected: Codex')).toBeVisible();
  await ai.getByRole('button', { name: 'Disconnect' }).click();
  await expect(ai.getByText('Not connected: Codex')).toBeFocused();
  await expect(ai.getByRole('group', { name: 'Connect with' })).toBeVisible();
  await expect(ai.getByText('Not connected: Codex')).toBeVisible();
  expect(saves).toEqual([
    { provider: 'codex' },
    { provider: 'codex', connect: true },
    { provider: 'claude' },
    { provider: 'codex' },
    { provider: 'codex', disconnect: true }
  ]);
});

test('the model list comes from the provider; with none picked, the first is used', async ({ page, isMobile }) => {
  const saves = await fakeSettings(page);
  const asks = await fakeModels(page, { models: ['model-new', 'model-old'] });
  const ai = await openHelper(page, isMobile);
  await ai.getByRole('button', { name: 'API key' }).click();
  await expect(ai.getByLabel('Provider')).toHaveValue('anthropic');
  await ai.getByLabel('API key').fill('sk-test-0123456789abcdWXYZ');
  await ai.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(ai.getByText('Connected: Anthropic')).toBeFocused();
  // Folded, the other API providers stay one pick away.
  await expect(ai.getByLabel('Provider')).toHaveValue('anthropic');
  // Nothing is fetched until the button is pressed.
  expect(asks).toEqual([]);
  const model = ai.getByLabel('Model', { exact: true });
  await expect(model).toHaveValue('');
  await expect(model.locator('option')).toHaveText(['Pick a model', 'Type a model id…']);
  await ai.getByRole('button', { name: 'List models' }).click();
  await expect(model).toHaveValue('model-new');
  await expect(model.locator('option')).toHaveText(['model-new', 'model-old', 'Type a model id…']);
  await model.selectOption('model-old');
  await expect(model).toHaveValue('model-old');
  // The list is kept: the picker shown again (here with the rest opened) has it, and nothing is asked again.
  await ai.getByRole('button', { name: 'Connection settings' }).click();
  await expect(model.locator('option')).toHaveText(['model-new', 'model-old', 'Type a model id…']);
  expect(asks).toEqual([{ provider: 'anthropic' }]);
  await ai.getByRole('button', { name: 'Refresh' }).click();
  expect(asks).toEqual([{ provider: 'anthropic' }, { provider: 'anthropic', refresh: true }]);
  expect(saves.slice(-2)).toEqual([
    { provider: 'anthropic', model: 'model-new' },
    { provider: 'anthropic', model: 'model-old' }
  ]);
  await axe(page);
});

test('a model list that fails shows why, and a field for a model id', async ({ page, isMobile }) => {
  const saves = await fakeSettings(page);
  await fakeModels(page, {
    status: 502,
    error: 'Nothing answers at localhost:11434. Start the model server on this computer, then try again.'
  });
  const ai = await openHelper(page, isMobile);
  await ai.getByRole('button', { name: 'API key' }).click();
  await ai.getByLabel('Provider').selectOption('openai-compatible');
  // A host on the internet needs a key first.
  await ai.getByLabel('Base URL').fill('https://openrouter.ai/api/v1');
  await ai.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(ai.getByText('Not connected: OpenAI-compatible API (openrouter.ai)')).toBeVisible();
  await ai.getByLabel('Host').selectOption('http://localhost:11434/v1');
  await expect(ai.getByLabel('Base URL')).toHaveValue('http://localhost:11434/v1');
  await ai.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(ai.getByText('Connected: OpenAI-compatible API (localhost:11434)')).toBeVisible();
  await ai.getByRole('button', { name: 'List models' }).click();
  await expect(ai.getByRole('alert')).toHaveText(
    /The model list could not be read. Nothing answers at localhost:11434/
  );
  await ai.getByLabel('Model id').fill('qwen3:8b');
  await ai.getByRole('button', { name: 'Use this model' }).click();
  await expect(ai.getByLabel('Model', { exact: true })).toHaveValue('qwen3:8b');
  await expect(ai.getByLabel('Model id')).toHaveCount(0);
  expect(saves.at(-1)).toEqual({ provider: 'openai-compatible', model: 'qwen3:8b' });
  await axe(page);
});
