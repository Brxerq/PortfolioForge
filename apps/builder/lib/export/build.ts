import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { lstat, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { childEnv, killTree, killTreeNow, spawnPlan } from '../ai/cli';
import { onBuilderExit } from '../exit-hook';
import { en } from '../i18n/en';
import { siteDir } from '../site-files';

/** The built site as path (with `/`) to bytes, or why there is none. */
export type Built = { ok: true; files: Record<string, Uint8Array> } | { ok: false; message: string };

/**
 * Builds the site for a base path ('' or '/name'). Kept to this one type so tests pass a fake: no test
 * runs the real build, which writes apps/site/out.
 */
export type Build = (basePath: string, signal: AbortSignal, maxBytes?: number) => Promise<Built>;

/** Why a zip is refused: it is made in memory, so a site with big videos goes to the folder instead. */
export const tooBig = (maxBytes: number) =>
  `The site is over ${Math.round(maxBytes / 1_000_000)} MB, too big for a zip. Use Export to a folder instead.`;

const LIMIT_MS = 10 * 60_000;
const MAX_LOG = 200_000;
// Windows: a running `next dev` holds files in the build folder. Next itself: a build already running.
const BUSY =
  /EBUSY|EPERM|resource busy or locked|operation not permitted|another .*(build|instance).* running|already running/i;

// The route answers in English; the dialog shows these in the builder's language (`buildText`).
const B = en.exporter.build;
export const BUILD = {
  siteDirSet: B.siteDirSet,
  notInstalled: B.notInstalled,
  busy: B.busy,
  tooLong: B.tooLong,
  stopped: B.stopped,
  envFile: (name: string) => B.envFile.replace('{name}', name),
  failed: (tail: string) => `${B.failed}${tail ? `\n${tail}` : ''}`
};

/**
 * Every file in a folder, by its path with `/`. Links are skipped: a build writes none. Null, with nothing read,
 * when the files add up to more than `maxBytes`.
 */
export async function readTree(dir: string, maxBytes = Infinity): Promise<Record<string, Uint8Array> | null> {
  const files: string[] = [];
  let total = 0;
  const walk = async (sub: string) => {
    for (const name of await readdir(path.join(dir, sub))) {
      const rel = sub ? `${sub}/${name}` : name;
      const info = await lstat(path.join(dir, rel));
      if (info.isDirectory()) await walk(rel);
      else if (info.isFile()) {
        files.push(rel);
        total += info.size;
      }
    }
  };
  await walk('');
  if (total > maxBytes) return null;
  const out: Record<string, Uint8Array> = {};
  for (const rel of files) out[rel] = await readFile(path.join(dir, rel));
  return out;
}

/** `next build` in apps/site: node runs the Next bin, no shell, the few variables `childEnv` keeps. */
export const realBuild: Build = async (basePath, signal, maxBytes) => {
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
    // The build would outlive the builder (its own group elsewhere, its own tree on Windows): the builder's
    // exit, Ctrl+C or a stop also kills it, waiting for taskkill on Windows.
    const release = onBuilderExit(() => {
      if (child.pid) killTreeNow(child.pid);
      child.kill('SIGKILL');
    });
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
    const files = await readTree(path.join(site, 'out'), maxBytes);
    return files ? { ok: true, files } : { ok: false, message: tooBig(maxBytes ?? 0) };
  } catch {
    return { ok: false, message: BUILD.failed('') };
  }
};
