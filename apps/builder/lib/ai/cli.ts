import { spawn, spawnSync, type SpawnOptions } from 'node:child_process';
import { accessSync, constants, existsSync, readFileSync, statSync } from 'node:fs';
import { chmod, mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import path from 'node:path';
import { onBuilderExit } from '../exit-hook';
import { repoRoot } from '../settings';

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
 * A PATH folder a project could have put a program in: inside the repo (`root`), or a `node_modules`
 * folder (pnpm puts `node_modules/.bin` on PATH for its scripts). A program there is not the person's own.
 */
export function untrustedDir(dir: string, root: string, platform = process.platform): boolean {
  const norm = (p: string) => (platform === 'win32' ? path.resolve(p).toLowerCase() : path.resolve(p));
  const rel = path.relative(norm(root), norm(dir));
  // `..name` is a folder inside `root`; only `..` itself or `../…` leaves it.
  const inside = rel === '' || (rel !== '..' && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel));
  return inside || dir.split(/[\\/]/).some((part) => part.toLowerCase() === 'node_modules');
}

/**
 * Finds `name` the way a shell would, without one: each PATH folder, then `extra` folders, in order. On
 * Windows each folder is tried for `.exe`, `.com`, `.cmd` and `.bat`, so a later folder never wins. Never
 * the current folder, the repo or a `node_modules` folder. Null when it is not installed.
 */
export function findCommand(
  name: string,
  { env = process.env as Env, platform = process.platform, extra = [] as string[], root = repoRoot() } = {}
): Command | null {
  const pathVar = env.PATH ?? env.Path ?? '';
  const dirs = [...pathVar.split(platform === 'win32' ? ';' : ':'), ...extra].filter(
    (d) => d && path.isAbsolute(d) && !untrustedDir(d, root, platform)
  );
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
  // PATH order, as a shell: the first folder with a program wins, whatever its kind.
  for (const dir of dirs)
    for (const ext of ['.exe', '.com', '.cmd', '.bat']) {
      const file = path.join(dir, name + ext);
      if (ext === '.exe' || ext === '.com') {
        if (isFile(file)) return { file, prefix: [] };
        continue;
      }
      if (!existsSync(file)) continue;
      const found = shimCommand(file);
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
  /** The most stdout, stderr or read-back file kept, in bytes; past it the run is stopped. */
  maxBytes?: number;
  /** Variables set for this run on top of the few `childEnv` passes on. */
  env?: (paths: { dir: string; cwd: string }) => Record<string, string>;
  /** A folder to run in instead of the empty one (Publish runs git in the export folder). */
  cwd?: string;
};

// What the program may see of the builder's environment: where it is, where the person's home and login
// live, and where temp files go. Not the builder's keys (ANTHROPIC_API_KEY, OPENAI_*), not CLAUDECODE*.
const ENV_KEEP = new Set([
  'PATH',
  'HOME',
  'USERPROFILE',
  'APPDATA',
  'LOCALAPPDATA',
  'SYSTEMROOT',
  'WINDIR',
  'PATHEXT',
  'TEMP',
  'TMP',
  'TMPDIR',
  'CODEX_HOME',
  'CLAUDE_CONFIG_DIR'
]);

/** The environment the program gets: only the names in ENV_KEEP. */
export function childEnv(env: Env = process.env, platform = process.platform): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [name, value] of Object.entries(env))
    if (value !== undefined && ENV_KEEP.has(platform === 'win32' ? name.toUpperCase() : name)) out[name] = value;
  return out;
}

/**
 * Where a run's temp folder goes: a folder only this user can open. On Windows the temp folder is the
 * user's own; elsewhere `/tmp` is shared, so the user's cache folder, mode 0700.
 */
export async function runsDir(platform = process.platform): Promise<string> {
  if (platform === 'win32') return tmpdir();
  const xdg = process.env.XDG_CACHE_HOME;
  const dir = path.join(xdg && path.isAbsolute(xdg) ? xdg : path.join(homedir(), '.cache'), 'portfolioforge');
  await mkdir(dir, { recursive: true, mode: 0o700 });
  await chmod(dir, 0o700);
  return dir;
}

// A program still running when the builder exits is killed with what it started.
const running = new Set<number>();
let exitHook = false;
const watch = (pid: number) => {
  running.add(pid);
  if (exitHook) return;
  exitHook = true;
  // Exit, Ctrl+C or a stop: the groups go first. Cleared after, so a later kill cannot hit a reused pid.
  onBuilderExit(() => {
    for (const p of running) killTreeNow(p);
    running.clear();
  });
};

/** How the program is started. Kept apart so a test can check it: no shell, a list of arguments. */
export function spawnPlan(
  cmd: Command,
  args: string[],
  cwd: string,
  platform = process.platform,
  env: Record<string, string> = childEnv(process.env, platform)
) {
  const options: SpawnOptions = {
    cwd,
    // Only these: not the builder's own NODE_ENV either.
    env: env as NodeJS.ProcessEnv,
    shell: false,
    windowsHide: true,
    stdio: ['pipe', 'pipe', 'pipe'],
    // Elsewhere its own process group, so a kill reaches what it started.
    detached: platform !== 'win32'
  };
  return { file: cmd.file, args: [...cmd.prefix, ...args], options };
}

// By its full path: the builder's PATH is not trusted to find it.
const taskkill = () => path.join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'taskkill.exe');

/** Stops the program and everything it started. */
export function killTree(pid: number, platform = process.platform) {
  if (platform === 'win32') {
    const kill = spawn(taskkill(), ['/pid', String(pid), '/T', '/F'], {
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

/** `killTree` for the builder's exit: on Windows it waits for taskkill, as the process ends right after. */
export function killTreeNow(pid: number, platform = process.platform) {
  if (platform !== 'win32') return killTree(pid, platform);
  spawnSync(taskkill(), ['/pid', String(pid), '/T', '/F'], {
    shell: false,
    windowsHide: true,
    stdio: 'ignore',
    // A taskkill that stalls must not hold the builder's exit.
    timeout: 5000
  });
}

/** One run of the program. A Cancel or the time limit (`signal`) kills it. The temp folder is always deleted. */
export async function runCli(cmd: Command, run: CliRun): Promise<CliResult> {
  if (run.signal.aborted) return { ok: false, reason: 'stopped' };
  const max = run.maxBytes ?? 2_000_000;
  const dir = await mkdtemp(path.join(await runsDir(), 'pf-ai-'));
  const cwd = run.cwd ?? path.join(dir, 'work');
  try {
    if (!run.cwd) await mkdir(cwd);
    for (const [name, text] of Object.entries(run.files ?? {})) await writeFile(path.join(dir, name), text);
    const result = await new Promise<CliResult>((done) => {
      const env = { ...childEnv(), ...run.env?.({ dir, cwd }) };
      const plan = spawnPlan(cmd, run.args({ dir, cwd }), cwd, process.platform, env);
      const chunks = { stdout: [] as Buffer[], stderr: [] as Buffer[] };
      const size = { stdout: 0, stderr: 0 };
      let ended = null as { ok: false; reason: 'stopped' | 'too-long' } | null;
      let grace: ReturnType<typeof setTimeout> | undefined;
      let child: ReturnType<typeof spawn>;
      try {
        child = spawn(plan.file, plan.args, plan.options);
      } catch {
        return done({ ok: false, reason: 'not-started' });
      }
      if (child.pid) watch(child.pid);
      // Ended: its pid may be given to another program, which the exit kill must not hit. ('close' may never
      // come when a grandchild keeps the output open.)
      child.on('exit', () => child.pid && running.delete(child.pid));
      const finish = (r: CliResult) => {
        clearTimeout(grace);
        run.signal.removeEventListener('abort', onAbort);
        done(r);
      };
      const stop = (reason: 'stopped' | 'too-long') => {
        if (ended) return;
        ended = { ok: false, reason };
        if (child.pid) killTree(child.pid);
        child.kill('SIGKILL');
        // A program that does not end after the kill does not hold the request.
        grace = setTimeout(() => finish(ended!), 2000);
      };
      const onAbort = () => stop('stopped');
      run.signal.addEventListener('abort', onAbort, { once: true });
      // An abort between the first check and the listener has no event left to fire.
      if (run.signal.aborted) stop('stopped');
      for (const stream of ['stdout', 'stderr'] as const)
        child[stream]?.on('data', (chunk: Buffer) => {
          if (ended) return;
          size[stream] += chunk.length;
          if (size[stream] > max) return stop('too-long');
          chunks[stream].push(chunk);
        });
      child.stdin?.on('error', () => undefined);
      child.stdin?.end(run.stdin ?? '');
      child.on('error', () => finish(ended ?? { ok: false, reason: 'not-started' }));
      child.on('close', (code) => {
        // Only here: a program the grace timer gave up on is still killed when the builder exits.
        if (child.pid) running.delete(child.pid);
        finish(
          ended ?? {
            ok: true,
            code,
            stdout: Buffer.concat(chunks.stdout).toString('utf8'),
            stderr: Buffer.concat(chunks.stderr).toString('utf8'),
            files: {}
          }
        );
      });
    });
    if (result.ok)
      for (const name of run.read ?? []) {
        const file = path.join(dir, name);
        const bytes = await stat(file).then(
          (s) => s.size,
          () => -1
        );
        if (bytes > max) return { ok: false, reason: 'too-long' };
        result.files[name] = bytes < 0 ? '' : await readFile(file, 'utf8').catch(() => '');
      }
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

/**
 * Our message for a run that did not give a reply. Read from the exit code and stderr only: stdout carries
 * the model's own words, which the prompt could steer.
 */
export function cliFailure(
  r: CliResult,
  label: string,
  program: string
): { ok: false; status: number; message: string } {
  if (!r.ok)
    return r.reason === 'not-started'
      ? { ok: false, status: 502, message: CLI.notInstalled(label, program) }
      : r.reason === 'too-long'
        ? { ok: false, status: 502, message: CLI.tooLong(label) }
        : { ok: false, status: 502, message: CLI.stopped(label) };
  if (r.code !== 0 && LIMIT.test(r.stderr)) return { ok: false, status: 429, message: CLI.rateLimit(label) };
  if (r.code !== 0 && SIGN_IN.test(r.stderr))
    return { ok: false, status: 401, message: CLI.notSignedIn(label, program) };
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
