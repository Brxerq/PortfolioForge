import { createHash } from 'node:crypto';
import { readJson } from '../body';
import type { Json } from '../json-schema';
import { MODEL_OK, providerSettings, readSettings } from '../settings';
import { providerById, type ProviderSettings } from './providers';

// Server side of the AI helper: one request to the provider the person chose. The key is read from the
// local settings file here and goes to that provider only. It is never logged or put in a reply.

export const TIMEOUT_MS = 120_000;
const MAX_BYTES = 400_000;

const send = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

/**
 * The body of POST /api/ai, after the local-only guard: `{ provider, model?, system, user, schema }`.
 * Replies `{ result }` (the provider's JSON, not yet checked against the schema: the caller checks it) or
 * `{ error }`. When the browser drops the request (Cancel), the provider call is stopped too.
 */
export async function handleAi(req: Request, timeoutMs = TIMEOUT_MS): Promise<Response> {
  const body = await readJson(req, MAX_BYTES);
  if ('refused' in body) return body.refused;
  const b = (body.value ?? {}) as Record<string, unknown>;
  const provider = providerById(b.provider);
  if (!provider) return send({ error: 'Unknown provider' }, 400);
  if (
    typeof b.system !== 'string' ||
    typeof b.user !== 'string' ||
    !b.user.trim() ||
    !b.schema ||
    typeof b.schema !== 'object' ||
    Array.isArray(b.schema)
  )
    return send({ error: 'Nothing to send' }, 400);
  // '' is no model picked: a program then uses its own default.
  if (b.model !== undefined && b.model !== '' && (typeof b.model !== 'string' || !MODEL_OK.test(b.model)))
    return send({ error: 'Enter a model id' }, 400);

  let settings: ReturnType<typeof providerSettings>;
  try {
    settings = providerSettings(await readSettings(), provider);
  } catch {
    return send({ error: 'The settings file could not be read. Fix or delete .portfolioforge.local.json.' }, 500);
  }
  if (b.model) settings.model = b.model as string;
  const status = provider.status(settings);
  if (!status.ready) return send({ error: status.message ?? `${provider.label} is not connected` }, 400);

  const timeout = AbortSignal.timeout(timeoutMs);
  // The signal aborts an HTTP request and kills a program's process tree.
  const r = await provider
    .ask({ system: b.system, user: b.user, schema: b.schema as Json }, settings, AbortSignal.any([req.signal, timeout]))
    .catch(() => ({ ok: false as const, status: 502, message: `${provider.label} failed. Try again.` }));
  // Nobody reads the reply to a cancelled request; the status is for the log.
  if (req.signal.aborted) return send({ error: 'Cancelled' }, 499);
  if (timeout.aborted)
    return send({ error: `The provider did not answer in ${timeoutMs / 1000} seconds. Try again.` }, 504);
  return r.ok ? send({ result: r.value }) : send({ error: r.message }, r.status ?? 502);
}

const MODELS_MS = 30_000;
const CACHE_MS = 10 * 60_000;
const cache = new Map<string, { at: number; models: string[] }>();
/** Lists are kept per provider, key and base URL. The key is hashed, so the map holds no copy of it. */
const cacheKey = (id: string, s: ProviderSettings) =>
  `${id}\n${createHash('sha256').update(s.key).digest('hex')}\n${s.baseUrl}`;
/** For tests. */
export const clearModelCache = () => cache.clear();

/**
 * The body of POST /api/ai/models, after the local-only guard: `{ provider, refresh? }`. Replies `{ models }`
 * (ids from the provider's own list, kept in memory for 10 minutes; `refresh` fetches again) or `{ error }`.
 */
export async function handleModels(req: Request, timeoutMs = MODELS_MS, now = Date.now): Promise<Response> {
  const body = await readJson(req, 1000);
  if ('refused' in body) return body.refused;
  const b = (body.value ?? {}) as Record<string, unknown>;
  const provider = providerById(b.provider);
  if (!provider) return send({ error: 'Unknown provider' }, 400);
  let settings: ProviderSettings;
  try {
    settings = providerSettings(await readSettings(), provider);
  } catch {
    return send({ error: 'The settings file could not be read. Fix or delete .portfolioforge.local.json.' }, 500);
  }
  // A list needs all a request needs but the model, which it is there to pick.
  const status = provider.status({ ...settings, model: settings.model || 'any' });
  if (!status.ready) return send({ error: status.message ?? `${provider.label} is not connected` }, 400);
  const id = cacheKey(provider.id, settings);
  const kept = cache.get(id);
  if (kept && b.refresh !== true && now() - kept.at < CACHE_MS) return send({ models: kept.models });
  const timeout = AbortSignal.timeout(timeoutMs);
  const r = await provider
    .listModels(settings, AbortSignal.any([req.signal, timeout]))
    .catch(() => ({ ok: false as const, message: `${provider.label} failed. Try again.` }));
  if (req.signal.aborted) return send({ error: 'Cancelled' }, 499);
  if (timeout.aborted)
    return send({ error: `The model list did not come in ${timeoutMs / 1000} seconds. Try again.` }, 504);
  if (!r.ok) return send({ error: r.message }, 'status' in r && r.status ? r.status : 502);
  if (!r.models.length) return send({ error: 'The model list is empty. Type a model id.' }, 502);
  cache.set(id, { at: now(), models: r.models });
  return send({ models: r.models });
}
