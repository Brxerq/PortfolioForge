import { spawn, type SpawnOptions } from 'node:child_process';
import { accessSync, constants, existsSync, readFileSync, statSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

// Runs the person's own installed AI program (Claude Code, Codex) with their own login. Server only.
// Never through a shell: the program is found on PATH here, arguments go as a list and the prompt on stdin.
// The program runs in a new empty folder that is deleted afterwards. Nothing here reads its login files.

/** What to start: the program file and the arguments that come before ours (the JS entry of an npm shim). */
export type Command = { file: string; prefix: string[] };

type Env = Record<string, string | undefined>;

const isFile = (f: string) => {
  try {
    return statSync(f).isFile();
  } catch {
    return false;
  }
};

/**
 * An npm `.cmd` shim starts `node <entry>.js %*` through cmd.exe. Without a shell it does not start, so its
 * JS entry is run with node instead. A `.cmd` that is not such a shim is not run at all.
 */
export function shimCommand(shim: string, nodeFile = process.execPath): Command | null {
  let text: string;
  try {
    text = readFileSync(shim, 'utf8');
  } catch {
    return null;
  }
  const entry = /"%~?dp0%?\\?([^"%*&|<>]+?\.[cm]?js)"/i.exec(text)?.[1];
  if (!entry) return null;
  const dir = path.dirname(shim);
  const js = path.resolve(dir, entry);
  if (!isFile(js)) return null;
  // The shim prefers a node.exe beside it, as npm writes it.
  const node = path.join(dir, 'node.exe');
  return { file: isFile(node) ? node : nodeFile, prefix: [js] };
}

/**
 * Finds `name` the way a shell would, without one: each PATH folder, then `extra` folders. On Windows a
 * real `.exe` anywhere wins over a `.cmd` shim. Never the current folder. Null when it is not installed.
 */
export function findCommand(
  name: string,
  { env = process.env as Env, platform = process.platform, extra = [] as string[] } = {}
): Command | null {
  const pathVar = env.PATH ?? env.Path ?? '';
  const dirs = [...pathVar.split(platform === 'win32' ? ';' : ':'), ...extra].filter((d) => d && path.isAbsolute(d));
  if (platform !== 'win32') {
    for (const dir of dirs) {
      const file = path.join(dir, name);
      try {
        accessSync(file, constants.X_OK);
        if (isFile(file)) return { file, prefix: [] };
      } catch {
        // Not here, or not runnable.
      }
    }
    return null;
  }
  for (const dir of dirs)
    for (const ext of ['.exe', '.com'])
      if (isFile(path.join(dir, name + ext))) return { file: path.join(dir, name + ext), prefix: [] };
  for (const dir of dirs)
    for (const ext of ['.cmd', '.bat']) {
      const shim = path.join(dir, name + ext);
      if (!existsSync(shim)) continue;
      const found = shimCommand(shim);
      if (found) return found;
    }
  return null;
}

/** The home folder's `.local/bin`, where the native installers put their program. */
export const localBin = (env: Env = process.env) => {
  const home = env.USERPROFILE ?? env.HOME;
  return home ? [path.join(home, '.local', 'bin')] : [];
};

export type CliResult =
  | { ok: true; code: number | null; stdout: string; stderr: string; files: Record<string, string> }
  | { ok: false; reason: 'not-started' | 'stopped' | 'too-long' };

export type CliRun = {
  /** Our arguments; `dir` is the run's own temp folder (its files) and `cwd` the empty folder inside it. */
  args: (paths: { dir: string; cwd: string }) => string[];
  stdin?: string;
  signal: AbortSignal;
  /** Files to write into the temp folder first (not into the working folder), by name. */
  files?: Record<string, string>;
  /** Files to read back from the temp folder after the program ends. */
  read?: string[];
  /** The most stdout or stderr kept; past it the run is stopped. */
  maxBytes?: number;
};

/** How the program is started. Kept apart so a test can check it: no shell, a list of arguments. */
export function spawnPlan(cmd: Command, args: string[], cwd: string, platform = process.platform) {
  const options: SpawnOptions = {
    cwd,
    shell: false,
    windowsHide: true,
    stdio: ['pipe', 'pipe', 'pipe'],
    // Elsewhere its own process group, so a kill reaches what it started.
    detached: platform !== 'win32'
  };
  return { file: cmd.file, args: [...cmd.prefix, ...args], options };
}

/** Stops the program and everything it started. */
export function killTree(pid: number, platform = process.platform) {
  if (platform === 'win32') {
    // By its full path: the builder's PATH is not trusted to find it.
    const taskkill = path.join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'taskkill.exe');
    const kill = spawn(taskkill, ['/pid', String(pid), '/T', '/F'], {
      shell: false,
      windowsHide: true,
      stdio: 'ignore'
    });
    kill.on('error', () => undefined);
    return;
  }
  try {
    process.kill(-pid, 'SIGKILL');
  } catch {
    try {
      process.kill(pid, 'SIGKILL');
    } catch {
      // Already gone.
    }
  }
}

/** One run of the program. A Cancel or the time limit (`signal`) kills it. The temp folder is always deleted. */
export async function runCli(cmd: Command, run: CliRun): Promise<CliResult> {
  if (run.signal.aborted) return { ok: false, reason: 'stopped' };
  const dir = await mkdtemp(path.join(tmpdir(), 'pf-ai-'));
  const cwd = path.join(dir, 'work');
  try {
    await mkdir(cwd);
    for (const [name, text] of Object.entries(run.files ?? {})) await writeFile(path.join(dir, name), text);
    const result = await new Promise<CliResult>((done) => {
      const plan = spawnPlan(cmd, run.args({ dir, cwd }), cwd);
      const max = run.maxBytes ?? 2_000_000;
      const out = { stdout: '', stderr: '' };
      let ended = null as { ok: false; reason: 'stopped' | 'too-long' } | null;
      let child: ReturnType<typeof spawn>;
      try {
        child = spawn(plan.file, plan.args, plan.options);
      } catch {
        return done({ ok: false, reason: 'not-started' });
      }
      const stop = (reason: 'stopped' | 'too-long') => {
        if (ended) return;
        ended = { ok: false, reason };
        if (child.pid) killTree(child.pid);
      };
      const onAbort = () => stop('stopped');
      run.signal.addEventListener('abort', onAbort, { once: true });
      for (const stream of ['stdout', 'stderr'] as const)
        child[stream]?.on('data', (chunk: Buffer) => {
          out[stream] += chunk.toString('utf8');
          if (out[stream].length > max) stop('too-long');
        });
      child.stdin?.on('error', () => undefined);
      child.stdin?.end(run.stdin ?? '');
      child.on('error', () => {
        run.signal.removeEventListener('abort', onAbort);
        done(ended ?? { ok: false, reason: 'not-started' });
      });
      child.on('close', (code) => {
        run.signal.removeEventListener('abort', onAbort);
        done(ended ?? { ok: true, code, ...out, files: {} });
      });
    });
    if (result.ok)
      for (const name of run.read ?? [])
        result.files[name] = await readFile(path.join(dir, name), 'utf8').catch(() => '');
    return result;
  } finally {
    // Windows may hold the folder a moment after the program ends.
    await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }).catch(() => undefined);
  }
}

// Our own words for what went wrong. The program's own output is not passed on: it may name the account.
export const CLI = {
  notInstalled: (label: string, program: string) =>
    `${label} is not installed on this computer, or ${program} is not on PATH. Install it, then press Connect again.`,
  notSignedIn: (label: string, program: string) =>
    `${label} is not signed in. Run ${program} in a terminal and sign in, then press Connect again.`,
  notConnected: (label: string) => `${label} is not connected. Press Connect.`,
  rateLimit: (label: string) => `${label} says the usage limit is reached. Wait a little, then try again.`,
  failed: (label: string, program: string, code: number | null) =>
    `${label} stopped with an error${code === null ? '' : ` (exit ${code})`}. Run ${program} in a terminal to see why.`,
  tooLong: (label: string) => `${label} sent more output than expected, so it was stopped.`,
  stopped: (label: string) => `${label} was stopped.`
};

const SIGN_IN = /not (logged|signed) in|\/login|log ?in again|sign ?in|unauthori[sz]ed|authenticat/i;
const LIMIT = /rate.?limit|usage limit|quota|too many requests|limit reached/i;

/** Our message for a run that did not give a reply. */
export function cliFailure(
  r: CliResult,
  label: string,
  program: string,
  text = ''
): { ok: false; status: number; message: string } {
  if (!r.ok)
    return r.reason === 'not-started'
      ? { ok: false, status: 502, message: CLI.notInstalled(label, program) }
      : r.reason === 'too-long'
        ? { ok: false, status: 502, message: CLI.tooLong(label) }
        : { ok: false, status: 502, message: CLI.stopped(label) };
  const said = `${text}\n${r.stderr}`;
  if (LIMIT.test(said)) return { ok: false, status: 429, message: CLI.rateLimit(label) };
  if (SIGN_IN.test(said)) return { ok: false, status: 401, message: CLI.notSignedIn(label, program) };
  return { ok: false, status: 502, message: CLI.failed(label, program, r.code) };
}

/** Whether the program is installed and signed in: runs `--version`, then its own login check (exit 0). */
export async function checkCli(
  find: () => Command | null,
  login: string[],
  label: string,
  program: string,
  signal: AbortSignal
): Promise<{ ok: true } | { ok: false; message: string }> {
  const cmd = find();
  if (!cmd) return { ok: false, message: CLI.notInstalled(label, program) };
  const version = await runCli(cmd, { args: () => ['--version'], signal, maxBytes: 10_000 });
  if (!version.ok || version.code !== 0)
    return {
      ok: false,
      message: version.ok || version.reason === 'not-started' ? CLI.notInstalled(label, program) : CLI.stopped(label)
    };
  // Only the exit code is read: the output may name the account.
  const status = await runCli(cmd, { args: () => login, signal, maxBytes: 100_000 });
  if (!status.ok) return { ok: false, message: CLI.stopped(label) };
  return status.code === 0 ? { ok: true } : { ok: false, message: CLI.notSignedIn(label, program) };
}
