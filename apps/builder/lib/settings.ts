import { existsSync } from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { providers, type Provider, type ProviderSettings } from './ai/providers';
import { baseUrlOk, KEY_OK } from './ai/providers/http';
import { readJson, send } from './body';
import { readText, writeAtomic } from './site-files';

// The builder's local settings and the person's AI keys: one gitignored file in the repo root. Server only.
// A key comes in once, to be saved. After that only this file's readers on the server see it: no route
// returns it, and it is never logged or put in an error message.

/** The repo root: the nearest folder up from where the builder runs that holds `pnpm-workspace.yaml`. */
export function repoRoot(from = process.cwd()): string {
  for (let dir = path.resolve(/*turbopackIgnore: true*/ from); ; dir = path.dirname(dir)) {
    if (existsSync(path.join(dir, 'pnpm-workspace.yaml'))) return dir;
    // No workspace above: the folder it runs in.
    if (path.dirname(dir) === dir) return path.resolve(/*turbopackIgnore: true*/ from);
  }
}

/** `.portfolioforge.local.json` in the repo root. Tests point PF_SETTINGS_FILE at a scratch file. */
export const settingsFile = () =>
  path.resolve(
    /*turbopackIgnore: true*/ process.env.PF_SETTINGS_FILE || path.join(repoRoot(), '.portfolioforge.local.json')
  );

/**
 * A model id or alias: `vendor/model` ids (OpenRouter, Groq) and `name:tag` ones (Ollama) too. Never a leading
 * `-` (a program would read it as a flag) and never `..` (it goes into a URL path).
 */
export const MODEL_OK = /^(?!-)(?!.*\.\.)[\w.:/@-]{1,120}$/;

const Stored = z.looseObject({
  /** The provider in use. */
  provider: z.string().optional(),
  /** What each provider has saved, by provider id, so one vendor's key never goes to another. */
  providers: z
    .record(
      z.string(),
      z.looseObject({
        key: z.string().optional(),
        model: z.string().optional(),
        baseUrl: z.string().optional(),
        /** A program on this computer passed its check when the person pressed Connect. */
        connected: z.boolean().optional()
      })
    )
    .default({}),
  /** Where "Export" writes. Empty: the `export` folder in the repo root. */
  exportDir: z.string().optional(),
  /** Publish to Vercel: the person's own Vercel key, and the ids of the projects the builder made with it. */
  vercel: z.looseObject({ key: z.string().optional(), made: z.array(z.string()).default([]) }).optional()
});
export type Settings = z.infer<typeof Stored>;

/** The settings on disk. No file yet gives empty settings; a file that cannot be read or parsed throws. */
export async function readSettings(): Promise<Settings> {
  let text: string;
  try {
    text = await readText(settingsFile());
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return { providers: {} };
    throw error;
  }
  return Stored.parse(JSON.parse(text));
}

export async function writeSettings(settings: Settings): Promise<void> {
  // Keys are in it: on systems with file modes, only the owner may read it.
  await writeAtomic(settingsFile(), JSON.stringify(settings, null, 2) + '\n', 0o600);
}

/** The provider in use: the saved one while it is still on offer, else the first. */
export const currentProvider = (s: Settings): Provider =>
  providers().find((p) => p.id === s.provider) ?? providers()[0]!;

/** What a provider's `status`, `listModels` and `ask` get: its own saved values, defaults filled in. */
export const providerSettings = (s: Settings, p: Provider): ProviderSettings => {
  const own = s.providers[p.id] ?? {};
  return {
    key: own.key ?? '',
    model: own.model || p.defaultModel || '',
    baseUrl: own.baseUrl ?? '',
    connected: own.connected === true
  };
};

/** The folder "Export" writes to. Tests point PF_EXPORT_DIR at a scratch folder. */
export const exportDir = (s: Settings) =>
  path.resolve(/*turbopackIgnore: true*/ process.env.PF_EXPORT_DIR || s.exportDir || path.join(repoRoot(), 'export'));

export type PublicProvider = Pick<Provider, 'id' | 'label' | 'kind' | 'fields' | 'presets'> & {
  /** '' when none is picked: a program then uses its own default. */
  model: string;
  baseUrl: string;
  /** The last 4 characters of the saved key, or '' (no key, or a key too short to show part of). */
  keyLast4: string;
  hasKey: boolean;
  /** A program with a Connect check (installed, signed in). Optional: older replies do not have it. */
  canConnect?: boolean;
  /** Whether a request can be sent now; if not, `message` says what is missing. */
  ready: boolean;
  message?: string;
};

/** What the browser may know: everything but the keys. `model`, `baseUrl` and `keyLast4` are the current provider's. */
export type PublicSettings = {
  provider: string;
  model: string;
  baseUrl: string;
  keyLast4: string;
  exportDir: string;
  providers: PublicProvider[];
};

export function publicSettings(s: Settings): PublicSettings {
  const list = providers().map((p): PublicProvider => {
    const own = providerSettings(s, p);
    return {
      id: p.id,
      label: p.label,
      kind: p.kind,
      fields: p.fields,
      ...(p.presets ? { presets: p.presets } : {}),
      model: own.model,
      baseUrl: own.baseUrl,
      keyLast4: own.key.length >= 12 ? own.key.slice(-4) : '',
      hasKey: !!own.key,
      ...(p.check ? { canConnect: true } : {}),
      ...p.status(own)
    };
  });
  const current = list.find((p) => p.id === currentProvider(s).id)!;
  return {
    provider: current.id,
    model: current.model,
    baseUrl: current.baseUrl,
    keyLast4: current.keyLast4,
    exportDir: exportDir(s),
    providers: list
  };
}

/**
 * A save from the browser. `provider` picks the provider in use; `model`, `baseUrl` and `key` are saved for
 * it. An empty or missing `key` keeps the saved one; `disconnect` removes it and a program's connection.
 * `connect` runs a program's check (installed, signed in) and saves that it passed. An empty `model` or
 * `baseUrl` goes back to none.
 */
const Patch = z.strictObject({
  provider: z.string().optional(),
  model: z.union([z.literal(''), z.string().regex(MODEL_OK, 'Enter a model id')]).optional(),
  baseUrl: z
    .string()
    .refine(
      (u) => u === '' || baseUrlOk(u),
      'Use an https:// address, or http://localhost for a model on this computer'
    )
    .optional(),
  key: z
    .union([z.literal(''), z.string().regex(KEY_OK, 'The key has a space or a character a key cannot have')])
    .optional(),
  disconnect: z.literal(true).optional(),
  connect: z.literal(true).optional(),
  exportDir: z
    .string()
    .max(500)
    // eslint-disable-next-line no-control-regex
    .regex(/^[^\x00-\x1f]*$/)
    .optional()
});
export type SettingsPatch = z.infer<typeof Patch>;

const originOf = (url: string | undefined) => {
  try {
    return url ? new URL(url).origin : '';
  } catch {
    return '';
  }
};

/** The settings after a save, or why the save is refused. */
export function applyPatch(
  s: Settings,
  raw: unknown
): { ok: true; settings: Settings } | { ok: false; message: string } {
  const parsed = Patch.safeParse(raw);
  if (!parsed.success) {
    const first = parsed.error.issues[0]!;
    return { ok: false, message: `${first.path.join('.') || 'settings'}: ${first.message}` };
  }
  const patch = parsed.data;
  const p = patch.provider === undefined ? currentProvider(s) : providers().find((x) => x.id === patch.provider);
  if (!p) return { ok: false, message: 'Unknown provider' };
  for (const field of ['key', 'baseUrl'] as const)
    if (patch[field] && !p.fields.includes(field)) return { ok: false, message: `${p.label} takes no ${field}` };
  const own = { ...s.providers[p.id] };
  if (patch.model !== undefined) own.model = patch.model || undefined;
  if (patch.baseUrl !== undefined) {
    // A key saved for one host never goes to another: a new host needs the key again.
    if (!patch.key && originOf(patch.baseUrl) !== originOf(own.baseUrl)) own.key = undefined;
    own.baseUrl = patch.baseUrl || undefined;
  }
  if (patch.key) own.key = patch.key;
  if (patch.connect) {
    if (!p.check) return { ok: false, message: `${p.label} takes no Connect` };
    own.connected = true;
  }
  if (patch.disconnect) {
    own.key = undefined;
    own.connected = undefined;
  }
  return {
    ok: true,
    settings: {
      ...s,
      provider: p.id,
      providers: { ...s.providers, [p.id]: own },
      exportDir: patch.exportDir === undefined ? s.exportDir : patch.exportDir || undefined
    }
  };
}

const MAX_BYTES = 10_000;
const CHECK_MS = 30_000;

/** GET and PUT /api/settings, after the local-only guard. Every reply is `PublicSettings` or `{ error }`. */
export async function handleSettings(req: Request): Promise<Response> {
  let settings: Settings;
  try {
    settings = await readSettings();
  } catch {
    return send(
      { error: `The settings file ${path.basename(settingsFile())} could not be read. Fix or delete it.` },
      500
    );
  }
  if (req.method === 'GET') return send(publicSettings(settings));
  const body = await readJson(req, MAX_BYTES);
  if ('refused' in body) return body.refused;
  let next = applyPatch(settings, body.value);
  if (!next.ok) return send({ error: next.message }, 400);
  if ((body.value as SettingsPatch).connect) {
    // Connect runs the program's own check: installed, then signed in. Only pass or fail comes back.
    const p = currentProvider(next.settings);
    const checked = await p.check!(
      providerSettings(next.settings, p),
      AbortSignal.any([req.signal, AbortSignal.timeout(CHECK_MS)])
    ).catch(() => ({ ok: false as const, message: `${p.label} could not be checked. Try again.` }));
    if (!checked.ok) return send({ error: checked.message }, 400);
  }
  // The check can take 30 s: the patch goes on the settings as they are now, so a save meanwhile stays. One
  // read and write at a time, so two saves at once cannot drop each other's change.
  const run = queue.writing.then(async (): Promise<Response> => {
    let now: Settings;
    try {
      now = await readSettings();
    } catch {
      return send(
        { error: `The settings file ${path.basename(settingsFile())} could not be read. Fix or delete it.` },
        500
      );
    }
    const fresh = applyPatch(now, body.value);
    if (!fresh.ok) return send({ error: fresh.message }, 400);
    next = fresh;
    try {
      await writeSettings(next.settings);
    } catch {
      return send({ error: `The settings file ${path.basename(settingsFile())} could not be written.` }, 500);
    }
    return send(publicSettings(next.settings));
  });
  queue.writing = run.catch(() => undefined);
  return run;
}
// On globalThis: Next may load this module once per route (Settings, Vercel), and every copy must wait in one line.
const QUEUE = Symbol.for('portfolioforge.settings-queue');
const queue = ((globalThis as Record<symbol, { writing: Promise<unknown> } | undefined>)[QUEUE] ??= {
  writing: Promise.resolve()
});

/** A change to the settings as they are on disk now, one at a time with the saves above. */
export function updateSettings(change: (s: Settings) => Settings): Promise<Settings> {
  const run = queue.writing.then(async () => {
    const next = change(await readSettings());
    await writeSettings(next);
    return next;
  });
  queue.writing = run.catch(() => undefined);
  return run;
}
