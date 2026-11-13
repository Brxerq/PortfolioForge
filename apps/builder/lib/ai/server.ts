import { readJson } from '../body';
import type { Json } from '../json-schema';
import { MODEL_OK, providerSettings, readSettings } from '../settings';
import { providerById } from './providers';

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
  if (b.model !== undefined && (typeof b.model !== 'string' || !MODEL_OK.test(b.model)))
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
  const stop = () => provider.cancel?.();
  req.signal.addEventListener('abort', stop, { once: true });
  timeout.addEventListener('abort', stop, { once: true });
  const r = await provider
    .ask({ system: b.system, user: b.user, schema: b.schema as Json }, settings, AbortSignal.any([req.signal, timeout]))
    .catch(() => ({ ok: false as const, status: 502, message: `${provider.label} failed. Try again.` }));
  // Nobody reads the reply to a cancelled request; the status is for the log.
  if (req.signal.aborted) return send({ error: 'Cancelled' }, 499);
  if (timeout.aborted)
    return send({ error: `The provider did not answer in ${timeoutMs / 1000} seconds. Try again.` }, 504);
  return r.ok ? send({ result: r.value }) : send({ error: r.message }, r.status ?? 502);
}
