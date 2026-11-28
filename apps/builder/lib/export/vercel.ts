import { createHash } from 'node:crypto';
import { lstat, readFile } from 'node:fs/promises';
import path from 'node:path';
import { PAGES_EXCLUDE, sitePath } from '@portfolioforge/export';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { KEY_OK } from '../ai/providers/http';
import { readJson, send } from '../body';
import { readSettings, updateSettings, type Settings } from '../settings';
import { realBuild, type Build } from './build';
import { readMarker, type Places } from './folder';
import { exportSite, locked, savedConfig } from './handler';
import { projectName } from './vercel-name';
import { owns } from './write';

// Publish to Vercel: the site export, uploaded with Vercel's REST API to a project on the person's own Vercel
// account, with the person's own Vercel key. No Vercel program, no Git and no GitHub. The key is kept in the
// settings file with the AI keys and goes only to api.vercel.com; no route sends it back, and Vercel's replies
// are not passed on (they name the account): only the user name and the site address are read.

/** Why Publish to Vercel cannot go on. The dialog shows each in the builder's language. */
export type VercelError =
  'noKey' | 'badKey' | 'badName' | 'taken' | 'address' | 'limit' | 'failed' | 'stopped' | 'unreachable';
/** The step a `failed` publish stopped at. */
export type VercelStep = 'project' | 'upload' | 'deploy' | 'ready';

const API = 'https://api.vercel.com';
const CALL_MS = 60_000;
const READY_MS = 300_000;
const UPLOADS_AT_ONCE = 6;

export type Fetch = typeof fetch;
/** Status 0: no answer (`stopped` when the person stopped it). */
type Answer = { status: number; body: Record<string, unknown>; stopped?: boolean };

/** One call to Vercel's API with the key. Status 0: the call did not get an answer. */
async function call(
  doFetch: Fetch,
  key: string,
  signal: AbortSignal,
  route: string,
  init: { method?: string; json?: unknown; bytes?: Uint8Array; headers?: Record<string, string> } = {}
): Promise<Answer> {
  try {
    const res = await doFetch(`${API}${route}`, {
      method: init.method ?? (init.json === undefined && !init.bytes ? 'GET' : 'POST'),
      headers: {
        Authorization: `Bearer ${key}`,
        ...(init.json !== undefined && { 'Content-Type': 'application/json' }),
        ...init.headers
      },
      body: (init.bytes as BodyInit | undefined) ?? (init.json === undefined ? undefined : JSON.stringify(init.json)),
      redirect: 'error',
      signal: AbortSignal.any([signal, AbortSignal.timeout(CALL_MS)])
    });
    const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    return { status: res.status, body: body && typeof body === 'object' ? body : {} };
  } catch {
    return { status: 0, body: {}, stopped: signal.aborted };
  }
}

const fail = (error: VercelError, extra: Record<string, string> = {}, status = 409) =>
  send({ error, ...extra }, status);
/** The reply for an answer that is not a success. */
function refused(a: Answer, step: VercelStep): Response {
  if (a.status === 0) return a.stopped ? fail('stopped', {}, 499) : fail('unreachable', {}, 502);
  if (a.status === 401 || a.status === 403) return fail('badKey', {}, 401);
  if (a.status === 429) return fail('limit', {}, 429);
  return fail('failed', { step }, 502);
}

/** The Vercel user name the key belongs to, or the reply that says why there is none. */
async function whoIs(doFetch: Fetch, key: string, signal: AbortSignal): Promise<string | Response> {
  const a = await call(doFetch, key, signal, '/v2/user');
  if (a.status !== 200) return refused(a, 'project');
  const login = (a.body.user as { username?: unknown } | undefined)?.username;
  return typeof login === 'string' && /^[\w.-]{1,100}$/.test(login) ? login : fail('badKey', {}, 401);
}

const last4 = (key: string) => (key.length >= 12 ? key.slice(-4) : '');
const keyOf = (s: Settings) => s.vercel?.key ?? '';

/**
 * GET: whether a Vercel key is saved and whose it is. PUT `{ key }`: checks the key with Vercel and saves it;
 * PUT `{ disconnect: true }` removes it. POST `{ step: 'prepare', project }`: makes the project (or finds one
 * the builder made) and answers its site address; POST `{ step: 'deploy', project }`: exports the saved site
 * and puts it online there.
 */
export async function handleVercel(
  req: Request,
  doFetch: Fetch = fetch,
  build: Build = realBuild,
  places?: Places
): Promise<Response> {
  let settings: Settings;
  try {
    settings = await readSettings();
  } catch {
    return send({ error: 'The settings file could not be read. Fix or delete it.' }, 500);
  }
  if (req.method === 'GET') {
    const key = keyOf(settings);
    if (!key) return send({ hasKey: false });
    const login = await whoIs(doFetch, key, req.signal);
    if (login instanceof Response) return login;
    return send({ hasKey: true, login, keyLast4: last4(key) });
  }
  const body = await readJson(req, 2_000);
  if ('refused' in body) return body.refused;
  const value = (body.value ?? {}) as { key?: unknown; disconnect?: unknown; step?: unknown; project?: unknown };

  if (req.method === 'PUT') {
    if (value.disconnect === true) {
      await updateSettings((s) => ({ ...s, vercel: { made: s.vercel?.made ?? [] } }));
      return send({ hasKey: false });
    }
    const key = value.key;
    if (typeof key !== 'string' || !KEY_OK.test(key)) return fail('badKey', {}, 400);
    const login = await whoIs(doFetch, key, req.signal);
    if (login instanceof Response) return login;
    await updateSettings((s) => ({ ...s, vercel: { made: s.vercel?.made ?? [], key } }));
    return send({ hasKey: true, login, keyLast4: last4(key) });
  }

  const key = keyOf(settings);
  if (!key) return fail('noKey');
  if (!projectName(value.project)) return fail('badName', {}, 400);
  const name = value.project;
  if (value.step === 'prepare') return locked(() => prepare(doFetch, key, name, req.signal));
  if (value.step === 'deploy') return locked(() => deploy(doFetch, key, name, req.signal, build, places));
  return send({ error: 'Unknown step' }, 400);
}

/** The project of that name, when the builder made it: its id. A name the builder did not make is refused. */
async function ownProject(doFetch: Fetch, key: string, name: string, signal: AbortSignal) {
  const a = await call(doFetch, key, signal, `/v9/projects/${encodeURIComponent(name)}`);
  if (a.status === 404) return { missing: true as const };
  if (a.status !== 200) return { reply: refused(a, 'project') };
  const id = a.body.id;
  const made = (await readSettings()).vercel?.made ?? [];
  // Never a project the person made by hand: its site would be replaced.
  if (typeof id !== 'string' || !made.includes(id)) return { reply: fail('taken', { project: name }) };
  return { id };
}

/** The project's `.vercel.app` address on Vercel, when it has one yet. */
async function vercelAddress(doFetch: Fetch, key: string, id: string, signal: AbortSignal) {
  const a = await call(doFetch, key, signal, `/v9/projects/${encodeURIComponent(id)}/domains?production=true`);
  const domains = a.status === 200 && Array.isArray(a.body.domains) ? a.body.domains : [];
  const names = domains
    .map((d) => (d as { name?: unknown }).name)
    .filter((n): n is string => typeof n === 'string' && /^[a-z0-9.-]+\.vercel\.app$/.test(n))
    .sort((x, y) => x.length - y.length);
  return names[0] ? `https://${names[0]}/` : null;
}

async function prepare(doFetch: Fetch, key: string, name: string, signal: AbortSignal): Promise<Response> {
  const own = await ownProject(doFetch, key, name, signal);
  if ('reply' in own) return own.reply!;
  let id = 'id' in own ? own.id : undefined;
  if (!id) {
    // Plain files as they are: no framework, no build. Visitors see the site without a Vercel login.
    const made = await call(doFetch, key, signal, '/v11/projects', {
      json: { name, framework: null, ssoProtection: null }
    });
    if (made.status === 409) return fail('taken', { project: name });
    if (made.status !== 200 || typeof made.body.id !== 'string') return refused(made, 'project');
    const newId = made.body.id;
    await updateSettings((s) => ({
      ...s,
      vercel: { ...s.vercel, made: [...new Set([...(s.vercel?.made ?? []), newId])] }
    }));
    id = newId;
  }
  // Before the first deploy Vercel may not show the address yet: then the dialog builds for the usual one,
  // and builds again if the first deploy says another.
  const url = await vercelAddress(doFetch, key, id, signal);
  return send({ url: url ?? `https://${name}.vercel.app/`, sure: !!url });
}

/** The site files of the export in `dir`: the files its marker lists, without the export's own notes. */
async function siteFiles(dir: string): Promise<string[]> {
  const listed = Object.keys((await readMarker(dir)) ?? {}).filter(
    (f) => owns('site', f) && !PAGES_EXCLUDE.includes(f.split('/')[0]!) && f !== '.nojekyll'
  );
  const found = await Promise.all(
    listed.map((f) =>
      lstat(path.join(dir, f)).then(
        (i) => i.isFile(),
        () => false
      )
    )
  );
  return listed.filter((_, i) => found[i]);
}

async function deploy(
  doFetch: Fetch,
  key: string,
  name: string,
  signal: AbortSignal,
  build: Build,
  places?: Places
): Promise<Response> {
  const own = await ownProject(doFetch, key, name, signal);
  if ('reply' in own) return own.reply!;
  if (!('id' in own) || !own.id) return fail('failed', { step: 'project' }, 502);
  const id = own.id;
  // Vercel serves the site at the root of its address, so the build must be for a root address.
  const saved = await savedConfig();
  if ('error' in saved) return send({ error: saved.error }, 422);
  const url = (saved.config as PortfolioConfig).site.url;
  if (!url || sitePath(url) !== '') return fail('address');

  const exported = await exportSite(signal, build, places);
  const out = (await exported.json()) as { dir?: string; error?: string };
  if (!exported.ok || !out.dir) return send(out, exported.status);
  const dir = out.dir;

  // Every file once by its SHA-1, a few at a time; then the deployment names them.
  const files: { file: string; sha: string; size: number }[] = [];
  const names = await siteFiles(dir);
  for (let i = 0; i < names.length; i += UPLOADS_AT_ONCE) {
    const batch = await Promise.all(
      names.slice(i, i + UPLOADS_AT_ONCE).map(async (file) => {
        const bytes = new Uint8Array(await readFile(path.join(dir, file)));
        const sha = createHash('sha1').update(bytes).digest('hex');
        const a = await call(doFetch, key, signal, '/v2/files', {
          bytes,
          headers: {
            'Content-Type': 'application/octet-stream',
            'Content-Length': String(bytes.length),
            'x-vercel-digest': sha
          }
        });
        return a.status === 200 ? { file, sha, size: bytes.length } : refused(a, 'upload');
      })
    );
    for (const b of batch) {
      if (b instanceof Response) return b;
      files.push(b);
    }
  }

  const made = await call(doFetch, key, signal, '/v13/deployments?skipAutoDetectionConfirmation=1', {
    json: {
      name,
      project: id,
      target: 'production',
      files,
      projectSettings: { framework: null, buildCommand: null, installCommand: null, outputDirectory: null }
    }
  });
  const deployment = made.status === 200 ? made.body.id : undefined;
  if (typeof deployment !== 'string') return refused(made, 'deploy');

  // Plain files are ready in seconds; the wait is bounded.
  const until = Date.now() + READY_MS;
  for (;;) {
    const a = await call(doFetch, key, signal, `/v13/deployments/${encodeURIComponent(deployment)}`);
    if (a.status !== 200) return refused(a, 'ready');
    const state = a.body.readyState;
    if (state === 'READY') break;
    if (state === 'ERROR' || state === 'CANCELED') return fail('failed', { step: 'ready' }, 502);
    if (Date.now() > until) return fail('failed', { step: 'ready' }, 504);
    await new Promise((r) => setTimeout(r, 2000));
    if (signal.aborted) return fail('stopped', {}, 499);
  }
  const address = (await vercelAddress(doFetch, key, id, signal)) ?? url;
  return send({ url: address });
}
