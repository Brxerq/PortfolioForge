import { isProvider, parseReply, PROVIDERS, type AiTask, type ProviderId } from './ai';

/** Its own storage key: the API key is never part of the config, its history or apps/site. */
export const AI_KEY = 'pf-builder-ai';

export type AiSettings = { provider: ProviderId; model: string; key: string };

export function loadAiSettings(): AiSettings {
  let saved: Partial<AiSettings> = {};
  try {
    saved = JSON.parse(localStorage.getItem(AI_KEY) ?? '{}') ?? {};
  } catch {
    // No storage or a broken entry: start empty.
  }
  const provider = isProvider(saved.provider) ? saved.provider : 'anthropic';
  return {
    provider,
    model: typeof saved.model === 'string' && saved.model ? saved.model : PROVIDERS[provider].model,
    key: typeof saved.key === 'string' ? saved.key : ''
  };
}

export function saveAiSettings(s: AiSettings) {
  try {
    localStorage.setItem(AI_KEY, JSON.stringify(s));
  } catch {
    // Without storage the key lasts until the page closes.
  }
}

const FAIL = 'The builder could not run the AI helper. Run it on your own computer with pnpm dev:builder.';

/** Sends one task through the builder's own route. Called only from a button press. */
export async function askAi(
  s: AiSettings,
  task: AiTask
): Promise<{ ok: true; result: unknown } | { ok: false; message: string }> {
  try {
    const res = await fetch('/api/ai', {
      method: 'POST',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json', 'x-ai-key': s.key },
      body: JSON.stringify({ provider: s.provider, model: s.model, ...task })
    });
    const body = (await res.json()) as { result?: unknown; error?: string };
    if (!res.ok) return { ok: false, message: body.error ?? FAIL };
    // Checked here too, so nothing unchecked reaches the page whatever answered.
    const parsed = parseReply(task, body.result);
    return parsed.ok ? { ok: true, result: parsed.value } : parsed;
  } catch {
    return { ok: false, message: FAIL };
  }
}
