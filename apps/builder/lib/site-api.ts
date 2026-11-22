import { parseConfig, type Issue, type PortfolioConfig } from '@portfolioforge/schema';
import { fill, messagesNow } from './i18n';
import { problemsOf } from './problems';

/** `folder`: the site folder as the server names it. `none`: there is no saved site yet (the only failure that is safe to save over). */
export type SiteResult =
  { ok: true; config: PortfolioConfig; folder: string } | { ok: false; message: string; none?: boolean };

// Read when it is shown, so it follows the builder's language.
const fail = () => messagesNow().bar.noSite;

/** Where a picture is used, in the words of the builder's form ("Projects · item 2 · Cover"). */
function usedAt(config: PortfolioConfig, id: string): string | undefined {
  const paths: string[] = [];
  const walk = (v: unknown, at: string) => {
    if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${at}[${i}]`));
    else if (v && typeof v === 'object')
      for (const [k, x] of Object.entries(v))
        if (k === 'asset' && x === id) paths.push(at);
        else if (k !== 'assets') walk(x, at ? `${at}.${k}` : k);
  };
  walk(config, '');
  return problemsOf(
    config,
    paths.slice(0, 1).map((path) => ({ path, message: '' }))
  )[0]?.where;
}

async function reply(res: Response, sent?: PortfolioConfig): Promise<SiteResult> {
  let body: { config?: unknown; folder?: string; issues?: Issue[]; error?: string; cv?: boolean; missing?: string[] } =
    {};
  try {
    body = await res.json();
  } catch {
    return { ok: false, message: fail() };
  }
  if (res.ok) {
    const parsed = parseConfig(body.config);
    return parsed.ok
      ? { ok: true, config: parsed.config, folder: body.folder ?? 'apps/site' }
      : { ok: false, message: messagesNow().bar.notPortfolio };
  }
  if (body.issues?.length) {
    const first = body.issues[0]!;
    return { ok: false, message: `${first.path}: ${first.message}` };
  }
  if (body.cv || body.missing?.length) {
    const m = messagesNow();
    const named = (body.missing ?? []).map((id) => {
      const at = sent && usedAt(sent, id);
      return at ? `${at} (${id})` : id;
    });
    const list = [...(body.cv ? [m.cvFile.label] : []), ...named].join(', ');
    return { ok: false, message: fill(m.bar.missingFiles, { list }) };
  }
  return { ok: false, message: body.error ?? fail(), none: res.status === 404 };
}

const call = async (init?: RequestInit, sent?: PortfolioConfig): Promise<SiteResult> => {
  try {
    return await reply(await fetch('/api/site', { cache: 'no-store', ...init }), sent);
  } catch {
    return { ok: false, message: fail() };
  }
};

/** Reads the config saved in apps/site. */
export const loadFromSite = () => call();

/** Writes the config into apps/site, after the server checks it with the same rules as the site build. */
export const saveToSite = (config: PortfolioConfig) => {
  const run = call(
    { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(config) },
    config
  );
  saving = run;
  return run;
};
// The save running now, if any: an upload waits for it, as the save deletes the files its draft does not use.
let saving: Promise<unknown> = Promise.resolve();

export type Upload = { path: string; width: number; height: number; bytes: number };

// "Save to site" deletes the uploads the draft does not use. A file still on its way, or one a batch has sent but
// not yet added to the draft, is not in the draft yet, so Save waits while any upload runs, and an upload
// waits for a save that already runs.
let running = 0;
const watchers = new Set<() => void>();
export const uploadsRunning = () => running > 0;
export const onUploads = (watch: () => void) => (watchers.add(watch), () => void watchers.delete(watch));
/** Runs `run` as an upload: Save waits until it ends. A batch wraps its whole run, until its pictures join the draft. */
export async function holdUploads<T>(run: () => Promise<T>): Promise<T> {
  running++;
  watchers.forEach((w) => w());
  try {
    await saving;
    return await run();
  } finally {
    running--;
    watchers.forEach((w) => w());
  }
}

/** Sends one MP4 video to apps/site/public/uploads, as it is, with no size limit. The server names the file. */
export const uploadVideo = (file: File) => holdUploads(() => postVideo(file));
async function postVideo(
  file: File
): Promise<{ ok: true; upload: { path: string; bytes: number } } | { ok: false; message: string }> {
  try {
    const res = await fetch('/api/assets', {
      method: 'POST',
      body: file,
      headers: { 'Content-Type': 'video/mp4' },
      cache: 'no-store'
    });
    const body = (await res.json()) as { path: string; bytes: number; error?: string };
    return res.ok ? { ok: true, upload: body } : { ok: false, message: body.error ?? fail() };
  } catch {
    return { ok: false, message: fail() };
  }
}

/** Sends one picture to apps/site/public/uploads. The server names the file. */
export const uploadImage = (blob: Blob) => holdUploads(() => postImage(blob));
async function postImage(blob: Blob): Promise<{ ok: true; upload: Upload } | { ok: false; message: string }> {
  try {
    const res = await fetch('/api/assets', { method: 'POST', body: blob, cache: 'no-store' });
    const body = (await res.json()) as Upload & { error?: string };
    return res.ok ? { ok: true, upload: body } : { ok: false, message: body.error ?? fail() };
  } catch {
    return { ok: false, message: fail() };
  }
}
