import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { lstat, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { childEnv, killTree, spawnPlan } from '../ai/cli';
import { siteDir } from '../site-files';

/** The built site as path (with `/`) to bytes, or why there is none. */
export type Built = { ok: true; files: Record<string, Uint8Array> } | { ok: false; message: string };

/**
 * Builds the site for a base path ('' or '/name'). Kept to this one type so tests pass a fake: no test
 * runs the real build, which writes apps/site/out.
 */
export type Build = (basePath: string, signal: AbortSignal) => Promise<Built>;

const LIMIT_MS = 10 * 60_000;
const MAX_LOG = 200_000;
// Windows: a running `next dev` holds files in the build folder. Next itself: a build already running.
const BUSY =
  /EBUSY|EPERM|resource busy or locked|operation not permitted|another .*(build|instance).* running|already running/i;

export const BUILD = {
  siteDirSet:
    'This builder saves to the folder in PF_SITE_DIR, but the site build reads apps/site. Export is off while PF_SITE_DIR is set.',
  notInstalled: 'The site cannot be built: Next.js is not installed in apps/site. Run pnpm install, then export again.',
  busy: 'The site build folder is in use, most likely by the site dev server (pnpm dev). Stop it, then export again.',
  tooLong: 'The site build took more than 10 minutes, so it was stopped.',
  stopped: 'The site build was stopped.',
  envFile: (name: string) =>
    `apps/site/${name} exists. The site build reads it by itself and could put its values in the public site. Move it out of apps/site, then export again.`,
  failed: (tail: string) =>
    `The site build failed. Run pnpm build:site in a terminal to see why.${tail ? `\n${tail}` : ''}`
};

/** Every file in a folder, by its path with `/`. Links are skipped: a build writes none. */
export async function readTree(dir: string): Promise<Record<string, Uint8Array>> {
  const out: Record<string, Uint8Array> = {};
  const walk = async (sub: string) => {
    for (const name of await readdir(path.join(dir, sub))) {
      const rel = sub ? `${sub}/${name}` : name;
      const info = await lstat(path.join(dir, rel));
      if (info.isDirectory()) await walk(rel);
      else if (info.isFile()) out[rel] = await readFile(path.join(dir, rel));
    }
  };
  await walk('');
  return out;
}

/**
 * Elsewhere than Windows the build runs in its own process group (`spawnPlan` detaches it), so it would outlive
 * the builder. While it runs, the builder's exit, Ctrl+C or a stop also kills it. Returns the undo.
 */
function stayWithBuilder(kill: () => void): () => void {
  if (process.platform === 'win32') return () => undefined;
  const signals = ['SIGINT', 'SIGTERM'] as const;
  // With no other handler, Node would have exited on the signal: after the kill it still does.
  const handlers = signals.map((s) => {
    const alone = process.listenerCount(s) === 0;
    const on = () => {
      kill();
      if (alone) {
        process.off(s, on);
        process.kill(process.pid, s);
      }
    };
    process.on(s, on);
    return [s, on] as const;
  });
  process.once('exit', kill);
  return () => {
    for (const [s, on] of handlers) process.off(s, on);
    process.off('exit', kill);
  };
}

/** `next build` in apps/site: node runs the Next bin, no shell, the few variables `childEnv` keeps. */
export const realBuild: Build = async (basePath, signal) => {
  const site = siteDir();
  // `next build` reads apps/site/.env* by itself, and puts any NEXT_PUBLIC_ value from it into the page.
  const envFile = (await readdir(site).catch(() => [] as string[])).find((f) => f.toLowerCase().startsWith('.env'));
  if (envFile) return { ok: false, message: BUILD.envFile(envFile) };
  if (process.env.PF_SITE_DIR) return { ok: false, message: BUILD.siteDirSet };
  const bin = path.join(site, 'node_modules', 'next', 'dist', 'bin', 'next');
  if (!existsSync(bin)) return { ok: false, message: BUILD.notInstalled };
  const env = { ...childEnv(), NEXT_TELEMETRY_DISABLED: '1', ...(basePath && { PAGES_BASE_PATH: basePath }) };
  const plan = spawnPlan({ file: process.execPath, prefix: [bin] }, ['build'], site, process.platform, env);
  const stop = AbortSignal.any([signal, AbortSignal.timeout(LIMIT_MS)]);
  const result = await new Promise<{ code: number | null; log: string; why?: 'stopped' | 'too-long' }>((done) => {
    let log = '';
    let why: 'stopped' | 'too-long' | undefined;
    let grace: ReturnType<typeof setTimeout> | undefined;
    const child = spawn(plan.file, plan.args, { ...plan.options, stdio: ['ignore', 'pipe', 'pipe'] });
    const kill = () => {
      if (child.pid) killTree(child.pid);
      child.kill('SIGKILL');
    };
    const release = stayWithBuilder(kill);
    const finish = (code: number | null) => {
      clearTimeout(grace);
      stop.removeEventListener('abort', onStop);
      release();
      done({ code, log, why });
    };
    const onStop = () => {
      if (why) return;
      why = signal.aborted ? 'stopped' : 'too-long';
      kill();
      // A build that does not end after the kill does not hold the export (and the next one) forever.
      grace = setTimeout(() => finish(null), 2000);
    };
    stop.addEventListener('abort', onStop, { once: true });
    if (stop.aborted) onStop();
    for (const stream of [child.stdout, child.stderr])
      stream?.on('data', (chunk: Buffer) => {
        log = (log + chunk.toString('utf8')).slice(-MAX_LOG);
      });
    child.on('error', () => finish(-1));
    child.on('close', (code) => finish(code));
  });
  if (result.why === 'stopped') return { ok: false, message: BUILD.stopped };
  if (result.why === 'too-long') return { ok: false, message: BUILD.tooLong };
  if (result.code !== 0) {
    if (BUSY.test(result.log)) return { ok: false, message: BUILD.busy };
    // The last lines say what broke. The build sees no key: its variables are only those childEnv keeps.
    const tail = result.log
      // eslint-disable-next-line no-control-regex
      .replace(/\x1b\[[0-9;]*m/g, '')
      .trim()
      .split('\n')
      .slice(-8)
      .join('\n');
    return { ok: false, message: BUILD.failed(tail) };
  }
  try {
    return { ok: true, files: await readTree(path.join(site, 'out')) };
  } catch {
    return { ok: false, message: BUILD.failed('') };
  }
};
