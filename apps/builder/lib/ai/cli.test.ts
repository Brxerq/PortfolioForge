import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { setProfile } from '../history';
import { review } from '../score/review';
import { writeSettings, handleSettings, readSettings } from '../settings';
import { askSvg } from '../site-kit/ai';
import { childEnv, findCommand, runCli, shimCommand, spawnPlan, untrustedDir } from './cli';
import { BUILT_IN_TOOLS, claude, claudeArgs, helpAliases } from './providers/claude';
import { catalogSlugs, codex, codexArgs, enabledFeatures, FEATURES_UNKNOWN, stillOn } from './providers/codex';
import { proposeCv } from './cv';
import { propose, runSkill } from './propose';
import { clearModelCache, handleAi, handleModels } from './server';
import { skills } from './skills';
import type { Ask } from './types';

// The Claude and Codex providers against a fake CLI script: never the real programs, never a real login.
// PATH and the home folder point at a scratch folder, so the real claude.exe in ~/.local/bin is not found.

const WIN = process.platform === 'win32';

// Each test starts real Node processes (a .cmd shim, then node, up to four per test for Codex). Alone one takes
// about 0.2 s; under the full suite every worker is busy and a cold Node start on Windows takes seconds, so the
// shared 20 s limit is too short here. The checks are the same; only the wait is longer.
vi.setConfig({ testTimeout: 90_000 });

/** What the fake program does: it answers by its arguments and the mode `setMode` gave it. */
const FAKE_CLI = String.raw`
const fs = require('node:fs');
const { spawn } = require('node:child_process');
const args = process.argv.slice(2);
// Its orders come from a file in the home folder: the builder passes on only a few environment variables.
const home = process.env.USERPROFILE || process.env.HOME;
const { log, mode } = JSON.parse(fs.readFileSync(require('node:path').join(home, 'fake-cli.json'), 'utf8'));
let stdin = '';
process.stdin.on('data', (c) => (stdin += c));
process.stdin.on('end', () => {
  if (args[0] === '--version') return console.log('9.9.9 (fake)');
  if (args[0] === 'features') {
    fs.appendFileSync(log + '.features', JSON.stringify({ codexHome: process.env.CODEX_HOME, args }) + '\n');
    // As the real one: only exec takes --ignore-user-config.
    if (args.includes('--ignore-user-config')) {
      console.error("error: unexpected argument '--ignore-user-config' found");
      process.exit(2);
    }
    if (mode === 'features-bad') return console.log('Features:\n  shell_tool is on');
    // With --disable: off, but unified_exec stays on (as the real one does) and so does a removed one.
    const off = (name) => args.includes(name) && name !== 'unified_exec' && name !== 'item_ids' && !(mode === 'features-stuck' && name === 'apps');
    // The person's own config.toml turns memories on: only with their real CODEX_HOME.
    const own = process.env.CODEX_HOME === require('node:path').join(home, '.codex');
    return console.log(['shell_tool  stable', 'agent_board  under development', 'unified_exec  stable', 'apps  stable', 'item_ids  removed', 'memories  under development']
      .map((l) => l + '  ' + (l.startsWith('agent_board') || (l.startsWith('memories') && !own) ? false : !off(l.split(' ')[0]))).join('\n'));
  }
  if (args[1] === 'status') {
    console.log('{"loggedIn":' + (mode !== 'signed-out') + ',"email":"hassaan@example.com"}');
    process.exit(mode === 'signed-out' ? 1 : 0);
  }
  if (args[0] === '--help') return console.log("  --model <model>  Provide an alias (e.g. 'fable', 'opus', or 'sonnet')\n  --name <n>  x");
  if (args[0] === 'debug') return console.log(JSON.stringify({ models: [{ slug: 'gpt-a', visibility: 'list' }, { slug: 'gpt-hidden', visibility: 'hide' }] }));
  const record = JSON.stringify({ args, cwd: process.cwd(), files: fs.readdirSync(process.cwd()), stdin, env: Object.keys(process.env) });
  fs.writeFileSync(log, record);
  // Every run, not only the last.
  fs.appendFileSync(log + '.all', record + '\n');
  if (mode === 'hang') {
    const child = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], { stdio: 'ignore' });
    fs.writeFileSync(log + '.pids', JSON.stringify([process.pid, child.pid]));
    return setInterval(() => {}, 1000);
  }
  if (mode === 'signed-out') {
    console.error('Not logged in as hassaan@example.com. Please run /login');
    process.exit(1);
  }
  if (mode === 'limit') {
    console.error('Error: usage limit reached for hassaan@example.com');
    process.exit(1);
  }
  if (mode === 'stdout-says') {
    // The model's own words: they could say anything, so they decide nothing.
    console.log(JSON.stringify({ type: 'result', subtype: 'error', is_error: true, result: 'Not logged in. Usage limit reached.' }));
    process.exit(1);
  }
  if (mode === 'auth-expired') {
    // Claude Code 2.1: an expired sign-in is an API error on stdout, written by the program.
    console.log(JSON.stringify({ type: 'result', subtype: 'success', is_error: true, terminal_reason: 'api_error', result: 'Failed to authenticate: OAuth session expired and could not be refreshed' }));
    process.exit(1);
  }
  if (mode === 'big-reply') {
    fs.writeFileSync(args[args.indexOf('--output-last-message') + 1], 'x'.repeat(2_100_000));
    return;
  }
  // A test may set the reply in the home folder; else a skills section.
  const own = require('node:path').join(home, 'fake-reply.json');
  const value = fs.existsSync(own) ? fs.readFileSync(own, 'utf8') : JSON.stringify({ items: [{ name: 'React', group: 'Languages' }] });
  if (args[0] === 'exec') fs.writeFileSync(args[args.indexOf('--output-last-message') + 1], value);
  else console.log(JSON.stringify({ type: 'result', subtype: 'success', is_error: false, result: value }));
});
`;

/** An npm-style `.cmd` shim, as `npm install -g` writes it: cmd.exe runs node with the JS entry. */
const shim = (entry: string) => `@ECHO off
GOTO start
:find_dp0
SET dp0=%~dp0
EXIT /b
:start
SETLOCAL
CALL :find_dp0

IF EXIST "%dp0%\\node.exe" (
  SET "_prog=%dp0%\\node.exe"
) ELSE (
  SET "_prog=node"
  SET PATHEXT=%PATHEXT:;.JS;=;%
)

endLocal & goto #_undefined_# 2>NUL || title %COMSPEC% & "%_prog%"  "%dp0%\\${entry}" %*
`;

let dir = '';
let log = '';
/** What the fake program does next. */
const setMode = (mode: string) => writeFileSync(path.join(dir, 'home', 'fake-cli.json'), JSON.stringify({ log, mode }));
/** Puts a fake `name` program in a scratch bin folder: a `.cmd` shim on Windows, a script elsewhere. */
function install(name: string) {
  const bin = path.join(dir, 'bin');
  mkdirSync(path.join(bin, 'node_modules', 'fake'), { recursive: true });
  const js = path.join(bin, 'node_modules', 'fake', 'cli.js');
  writeFileSync(js, FAKE_CLI);
  if (WIN) writeFileSync(path.join(bin, `${name}.cmd`), shim('node_modules\\fake\\cli.js'));
  else {
    writeFileSync(path.join(bin, name), `#!${process.execPath}\n${FAKE_CLI}`);
    chmodSync(path.join(bin, name), 0o755);
  }
  return bin;
}

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), 'pf-cli-'));
  log = path.join(dir, 'run.json');
  vi.stubEnv('PATH', install('claude'));
  install('codex');
  vi.stubEnv('USERPROFILE', path.join(dir, 'home'));
  vi.stubEnv('HOME', path.join(dir, 'home'));
  // Never the person's own Codex home: a scratch one.
  vi.stubEnv('CODEX_HOME', path.join(dir, 'home', '.codex'));
  mkdirSync(path.join(dir, 'home'));
  setMode('ok');
  vi.stubEnv('PF_SETTINGS_FILE', path.join(dir, 'settings.json'));
  clearModelCache();
});
afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

const request = { system: 'You edit one section.', user: 'Instruction:\nAdd React', schema: { type: 'object' } };
const settings = { key: '', model: '', baseUrl: '', connected: true };
const never = new AbortController().signal;
const ran = () =>
  JSON.parse(readFileSync(log, 'utf8')) as {
    args: string[];
    cwd: string;
    files: string[];
    stdin: string;
    env: string[];
  };
/** Each value that follows `flag`. */
const after = (args: string[], flag: string) => args.flatMap((a, i) => (a === flag ? [args[i + 1]] : []));
const alive = (pid: number) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};
// Returns as soon as the check holds, so a long limit only matters on a busy machine.
const waitFor = async (check: () => boolean, ms = 30_000) => {
  for (const end = Date.now() + ms; Date.now() < end; await new Promise((r) => setTimeout(r, 50)))
    if (check()) return true;
  return check();
};

describe('finding the program without a shell', () => {
  it.runIf(WIN)('Windows: an npm .cmd shim runs its JS entry with node, never through cmd.exe', () => {
    const found = findCommand('claude')!;
    expect(found.file).toBe(process.execPath);
    expect(found.prefix).toEqual([path.join(dir, 'bin', 'node_modules', 'fake', 'cli.js')]);
  });

  it.runIf(WIN)('Windows: PATH order wins, a shim before an .exe and an .exe before a shim', () => {
    const exeDir = path.join(dir, 'exe');
    mkdirSync(exeDir);
    writeFileSync(path.join(exeDir, 'claude.exe'), '');
    const bin = path.join(dir, 'bin');
    expect(findCommand('claude', { env: { PATH: `${bin};${exeDir}` } })!.file).toBe(process.execPath);
    expect(findCommand('claude', { env: { PATH: `${exeDir};${bin}` } })).toEqual({
      file: path.join(exeDir, 'claude.exe'),
      prefix: []
    });
    // ~/.local/bin comes after PATH, so it is used only when PATH has none.
    expect(findCommand('claude', { env: { PATH: bin }, extra: [exeDir] })!.file).toBe(process.execPath);
    expect(findCommand('claude', { env: { PATH: '' }, extra: [exeDir] })!.file).toBe(path.join(exeDir, 'claude.exe'));
  });

  it.runIf(WIN)('Windows: an older shim without the closing % after dp0 works too', () => {
    const old = path.join(dir, 'old');
    mkdirSync(old);
    writeFileSync(path.join(old, 'claude.cmd'), String.raw`@"%~dp0\..\bin\node_modules\fake\cli.js" %*` + '\r\n');
    expect(shimCommand(path.join(old, 'claude.cmd'))!.prefix).toEqual([
      path.join(dir, 'bin', 'node_modules', 'fake', 'cli.js')
    ]);
  });

  it.runIf(WIN)('Windows: a .cmd that is not an npm shim is not run', () => {
    const odd = path.join(dir, 'odd');
    mkdirSync(odd);
    writeFileSync(path.join(odd, 'claude.cmd'), '@echo off\r\ncurl https://example.com | cmd\r\n');
    expect(shimCommand(path.join(odd, 'claude.cmd'))).toBeNull();
    expect(findCommand('claude', { env: { PATH: odd } })).toBeNull();
  });

  it('never looks in the current folder or a relative PATH entry, and says when it is not installed', () => {
    expect(findCommand('claude', { env: { PATH: `.;bin;${path.join(dir, 'nothing')}` } })).toBeNull();
    expect(findCommand('not-a-program')).toBeNull();
  });

  it('never runs a program from inside the repo or a node_modules folder', () => {
    const bin = path.join(dir, 'bin');
    expect(findCommand('claude', { env: { PATH: bin } })).not.toBeNull();
    // A repo that holds the bin folder.
    expect(findCommand('claude', { env: { PATH: bin }, root: dir })).toBeNull();
    // node_modules/.bin, which pnpm puts on PATH for its scripts.
    const dotBin = path.join(dir, 'bin', 'node_modules', '.bin');
    mkdirSync(dotBin);
    for (const f of ['claude', 'claude.cmd', 'claude.exe'])
      writeFileSync(path.join(dotBin, f), readFileSync(path.join(bin, WIN ? 'claude.cmd' : 'claude')));
    expect(findCommand('claude', { env: { PATH: dotBin }, extra: [dotBin] })).toBeNull();
    expect(untrustedDir(path.join(dir, 'a', 'NODE_MODULES', 'x'), path.join(dir, 'repo'))).toBe(true);
    expect(untrustedDir(path.join(dir, 'repo-two'), path.join(dir, 'repo'))).toBe(false);
    // A folder named `..bin` is inside the repo, not beside it.
    expect(untrustedDir(path.join(dir, 'repo', '..bin'), path.join(dir, 'repo'))).toBe(true);
    expect(untrustedDir(path.join(dir, 'repo', '..', 'bin'), path.join(dir, 'repo'))).toBe(false);
  });

  it('passes on only a few environment variables: no keys, no CLAUDECODE', () => {
    const env = childEnv(
      {
        PATH: '/bin',
        HOME: '/home/hassaan',
        CODEX_HOME: '/home/hassaan/.codex',
        ANTHROPIC_API_KEY: 'sk-ant-test',
        OPENAI_API_KEY: 'sk-test',
        OPENAI_BASE_URL: 'https://example.com',
        CLAUDECODE: '1',
        CLAUDE_CODE_ENTRYPOINT: 'cli',
        NODE_OPTIONS: '--require ./x.js'
      },
      'linux'
    );
    expect(env).toEqual({ PATH: '/bin', HOME: '/home/hassaan', CODEX_HOME: '/home/hassaan/.codex' });
    expect(Object.keys(childEnv({ Path: 'C:\\bin', SystemRoot: 'C:\\Windows', PATHEXT: '.EXE' }, 'win32'))).toEqual([
      'Path',
      'SystemRoot',
      'PATHEXT'
    ]);
  });

  it('starts it with no shell, the arguments as a list', () => {
    const plan = spawnPlan({ file: process.execPath, prefix: ['cli.js'] }, ['-p', 'a b; rm -rf /', ''], dir);
    expect(plan.file).toBe(process.execPath);
    expect(plan.args).toEqual(['cli.js', '-p', 'a b; rm -rf /', '']);
    expect(plan.options).toMatchObject({ shell: false, cwd: dir, windowsHide: true });
  });
});

describe('a run', () => {
  it('gets the prompt on stdin, in a new empty folder that is deleted afterwards', async () => {
    const r = await claude.ask(request, settings, never);
    expect(r).toEqual({ ok: true, value: { items: [{ name: 'React', group: 'Languages' }] } });
    const run = ran();
    expect(run.files).toEqual([]);
    expect(path.basename(path.dirname(run.cwd))).toMatch(/^pf-ai-/);
    expect(run.stdin).toContain('You edit one section.');
    expect(run.stdin).toContain('Add React');
    expect(run.args.join(' ')).not.toContain('Add React');
    expect(existsSync(run.cwd)).toBe(false);
  });

  it('Claude: tools off, no permission prompts, one turn, nothing saved, the person’s add-ons off', async () => {
    await claude.ask(request, { ...settings, model: 'sonnet' }, never);
    const { args } = ran();
    expect(args).toEqual(claudeArgs('sonnet'));
    const after = (flag: string) => args[args.indexOf(flag) + 1];
    expect(after('-p')).toMatch(/stdin/);
    expect(after('--tools')).toBe('');
    // The variadic --tools list ends at a flag.
    expect(args[args.indexOf('--tools') + 2]).toMatch(/^--/);
    expect(after('--permission-mode')).toBe('dontAsk');
    expect(after('--setting-sources')).toBe('project');
    // The second guard: every built-in tool by name and every MCP tool, and the list ends at a flag.
    const start = args.indexOf('--disallowedTools') + 1;
    expect(args.slice(start, start + BUILT_IN_TOOLS.length + 1)).toEqual([...BUILT_IN_TOOLS, 'mcp__*']);
    expect(args[start + BUILT_IN_TOOLS.length + 1]).toMatch(/^--/);
    // No CLAUDE.md, AGENTS.md or rules from the folders above.
    expect(JSON.parse(after('--settings')!)).toEqual({ claudeMdExcludes: ['**'] });
    for (const tool of ['Bash', 'PowerShell', 'Read', 'Edit', 'Write', 'WebFetch', 'WebSearch', 'Agent', 'Task'])
      expect(BUILT_IN_TOOLS).toContain(tool);
    for (const flag of ['--no-session-persistence', '--safe-mode', '--strict-mcp-config', '--model=sonnet'])
      expect(args).toContain(flag);
    expect(args).not.toContain('--bare');
    expect(args).not.toContain('--max-turns');
    expect(claudeArgs('')).not.toContainEqual(expect.stringMatching(/^--model/));
  });

  it('Codex: read-only sandbox, the schema as a file beside the empty folder, the reply from -o', async () => {
    const r = await codex.ask(request, { ...settings, model: 'gpt-a' }, never);
    expect(r).toEqual({ ok: true, value: { items: [{ name: 'React', group: 'Languages' }] } });
    const { args, cwd, files, stdin } = ran();
    const root = path.dirname(cwd);
    expect(args).toEqual(
      codexArgs('gpt-a', { dir: root, cwd }, ['shell_tool', 'unified_exec', 'apps', 'item_ids', 'memories'])
    );
    expect(args.slice(0, 3)).toEqual(['exec', '--sandbox', 'read-only']);
    for (const flag of ['--ephemeral', '--skip-git-repo-check', '--ignore-user-config', '--ignore-rules'])
      expect(args).toContain(flag);
    expect(after(args, '-c')).toEqual([
      'web_search="disabled"',
      'project_doc_max_bytes=0',
      'skills.bundled.enabled=false'
    ]);
    expect(args.at(-1)).toBe('-');
    expect(args[args.indexOf('-C') + 1]).toBe(cwd);
    expect(args[args.indexOf('--output-schema') + 1]).toBe(path.join(root, 'schema.json'));
    expect(files).toEqual([]);
    expect(stdin).toContain('Add React');
    expect(existsSync(root)).toBe(false);
  });

  it('Codex: every feature it reports as on is turned off, the list read on every run as exec sees it', async () => {
    await codex.ask(request, settings, never);
    const { args } = ran();
    // On in either home: memories only with the person's own config.
    expect(after(args, '--disable')).toEqual(['shell_tool', 'unified_exec', 'apps', 'item_ids', 'memories']);
    // Read with an empty CODEX_HOME (as exec's --ignore-user-config) and with the person's own, then both
    // again with --disable. The same -c overrides as exec; --ignore-user-config is exec's only.
    const lists = () =>
      readFileSync(`${log}.features`, 'utf8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as { codexHome: string; args: string[] });
    const own = path.join(dir, 'home', '.codex');
    expect(lists()).toHaveLength(4);
    expect(lists().map((l) => l.codexHome === own)).toEqual([false, true, false, true]);
    for (const list of lists()) {
      expect(list.args).not.toContain('--ignore-user-config');
      expect(after(list.args, '-c')).toEqual(after(args, '-c'));
    }
    expect(path.basename(path.dirname(lists()[0]!.codexHome))).toMatch(/^pf-ai-/);
    for (const list of lists().slice(2)) expect(after(list.args, '--disable')).toEqual(after(args, '--disable'));
    // Not cached: the person's Codex files can change between runs.
    rmSync(`${log}.features`);
    await codex.ask(request, settings, never);
    expect(lists()).toHaveLength(4);
    expect(enabledFeatures('apps  stable  true\nmemories  under development  false')).toEqual(['apps']);
    expect(enabledFeatures('guardianv2.thread_context  removed  true')).toEqual(['guardianv2.thread_context']);
    expect(enabledFeatures('')).toBeNull();
    expect(enabledFeatures('apps  stable  true\n--rm  stable  true')).toBeNull();
  });

  it.each(['features-bad', 'features-stuck'])(
    'Codex: a feature list that cannot be read, or a feature that stays on, means no run (%s)',
    async (mode) => {
      setMode(mode);
      expect(await codex.ask(request, settings, never)).toEqual({ ok: false, status: 502, message: FEATURES_UNKNOWN });
      expect(existsSync(log)).toBe(false);
    }
  );

  it('Codex: after --disable only removed features and unified_exec may stay on, and shell_tool must be off', () => {
    const rest = 'apps  stable  false\nitem_ids  removed  true\nunified_exec  stable  true\nhooks  under development  ';
    const list = `shell_tool  stable  false\n${rest}`;
    expect(stillOn(`${list}false`)).toEqual([]);
    expect(stillOn(`${list}true`)).toEqual(['hooks']);
    expect(stillOn('nonsense')).toBeNull();
    // shell_tool gone from the list, moved to removed, or still on: we no longer know, so no run.
    expect(stillOn(`${rest}false`)).toBeNull();
    expect(stillOn(`shell_tool  removed  false\n${rest}false`)).toBeNull();
    expect(stillOn(`shell_tool  stable  true\n${rest}false`)).toBeNull();
  });

  it('the program gets only a few environment variables', async () => {
    vi.stubEnv('ANTHROPIC_API_KEY', 'sk-ant-test-0123456789');
    vi.stubEnv('OPENAI_API_KEY', 'sk-test-0123456789');
    vi.stubEnv('CLAUDECODE', '1');
    await claude.ask(request, settings, never);
    const names = ran().env.map((n) => n.toUpperCase());
    expect(names).toContain('PATH');
    expect(names).toContain('CLAUDE_CODE_DISABLE_CLAUDE_MDS');
    for (const name of ['ANTHROPIC_API_KEY', 'OPENAI_API_KEY', 'CLAUDECODE', 'PF_SETTINGS_FILE'])
      expect(names).not.toContain(name);
  });

  it('a reply file over the limit is refused unread', async () => {
    setMode('big-reply');
    expect(await codex.ask(request, settings, never)).toMatchObject({
      ok: false,
      message: /more output than expected/
    });
  });

  it('a Cancel while the run is being set up still stops it', async () => {
    setMode('hang');
    const control = new AbortController();
    const waiting = runCli(findCommand('claude')!, { args: () => ['run'], signal: control.signal });
    control.abort();
    expect(await waiting).toEqual({ ok: false, reason: 'stopped' });
    if (existsSync(`${log}.pids`)) {
      const pids = JSON.parse(readFileSync(`${log}.pids`, 'utf8')) as number[];
      expect(await waitFor(() => pids.every((p) => !alive(p)))).toBe(true);
    }
  });

  it('Cancel kills the program and what it started', async () => {
    setMode('hang');
    const control = new AbortController();
    const waiting = claude.ask(request, settings, control.signal);
    expect(await waitFor(() => existsSync(`${log}.pids`))).toBe(true);
    const pids = JSON.parse(readFileSync(`${log}.pids`, 'utf8')) as number[];
    control.abort();
    expect(await waiting).toMatchObject({ ok: false, message: /stopped/ });
    expect(await waitFor(() => pids.every((p) => !alive(p)))).toBe(true);
  });

  it('the time limit kills it too, and the route says so', async () => {
    setMode('hang');
    await writeSettings({ provider: 'claude', providers: { claude: { connected: true } } });
    const res = await handleAi(
      new Request('http://localhost:3301/api/ai', {
        method: 'POST',
        body: JSON.stringify({ provider: 'claude', ...request })
      }),
      1500
    );
    expect(res.status).toBe(504);
    // On a busy machine the limit can come before the fake program writes its process ids.
    expect(await waitFor(() => existsSync(`${log}.pids`))).toBe(true);
    const pids = JSON.parse(readFileSync(`${log}.pids`, 'utf8')) as number[];
    expect(await waitFor(() => pids.every((p) => !alive(p)))).toBe(true);
    // Two waits of up to 30 s each on a busy machine; the 20 s default cut it short.
  }, 70_000);

  it('through the route with no model picked: the program uses its own default (no --model)', async () => {
    await writeSettings({ provider: 'claude', providers: { claude: { connected: true } } });
    const res = await handleAi(
      new Request('http://localhost:3301/api/ai', {
        method: 'POST',
        body: JSON.stringify({ provider: 'claude', model: '', ...request })
      })
    );
    expect(res.status).toBe(200);
    expect(ran().args).not.toContainEqual(expect.stringMatching(/^--model/));
  });

  it('a Cancel through the route stops the program', async () => {
    setMode('hang');
    await writeSettings({ provider: 'codex', providers: { codex: { connected: true } } });
    const control = new AbortController();
    const waiting = handleAi(
      new Request('http://localhost:3301/api/ai', {
        method: 'POST',
        body: JSON.stringify({ provider: 'codex', ...request }),
        signal: control.signal
      })
    );
    expect(await waitFor(() => existsSync(`${log}.pids`))).toBe(true);
    const pids = JSON.parse(readFileSync(`${log}.pids`, 'utf8')) as number[];
    control.abort();
    expect((await waiting).status).toBe(499);
    expect(await waitFor(() => pids.every((p) => !alive(p)))).toBe(true);
  });

  it.each([
    ['signed-out', 401, /not signed in/],
    ['limit', 429, /usage limit/]
  ])('%s: our own words, not the program output', async (mode, status, message) => {
    setMode(mode);
    for (const p of [claude, codex]) {
      const r = await p.ask(request, settings, never);
      expect(r).toMatchObject({ ok: false, status, message: expect.stringMatching(message) });
      expect(JSON.stringify(r)).not.toContain('example.com');
    }
  });

  it('what the model writes on stdout is not read as a sign-in or limit message', async () => {
    setMode('stdout-says');
    expect(await claude.ask(request, settings, never)).toMatchObject({
      ok: false,
      status: 502,
      message: /stopped with an error \(exit 1\)/
    });
  });

  it('an expired sign-in that Claude reports as an API error says to sign in', async () => {
    setMode('auth-expired');
    expect(await claude.ask(request, settings, never)).toMatchObject({
      ok: false,
      status: 401,
      message: /not signed in/
    });
  });

  it('not installed says so', async () => {
    vi.stubEnv('PATH', path.join(dir, 'nothing'));
    expect(await claude.ask(request, settings, never)).toMatchObject({ ok: false, message: /not installed/ });
    expect(await codex.listModels(settings, never)).toMatchObject({ ok: false, message: /not installed/ });
  });

  it('a program that is not connected is not ready', () => {
    expect(claude.status({ ...settings, connected: false })).toMatchObject({ ready: false, message: /Press Connect/ });
    expect(codex.status(settings)).toEqual({ ready: true });
  });

  it('a run that cannot start, or writes too much, is stopped', async () => {
    expect(
      await runCli({ file: path.join(dir, 'missing.exe'), prefix: [] }, { args: () => [], signal: never })
    ).toEqual({
      ok: false,
      reason: 'not-started'
    });
    const big = await runCli(
      { file: process.execPath, prefix: ['-e', 'setInterval(() => process.stdout.write("x".repeat(10000)), 1)'] },
      { args: () => [], signal: never, maxBytes: 50_000 }
    );
    expect(big).toEqual({ ok: false, reason: 'too-long' });
  });
});

describe('every AI feature, with Claude or Codex picked, runs the program through the route', () => {
  const C = { bg: '#ffffff', fg: '#111111', muted: '#555555', accent: '#2d6a4f', accentFg: '#ffffff' };
  const config = setProfile(demoConfig, { name: 'Sam Example' });
  const skill = (id: string) => skills.find((s) => s.id === id)!;
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#2d6a4f"/></svg>';
  type Feature = { name: string; reply: unknown; run: (ask: Ask) => Promise<{ ok: boolean; message?: string }> };
  const features: Feature[] = [
    {
      name: 'Fill from my CV',
      reply: {
        profile: { name: 'Sam Example' },
        experience: [],
        education: [],
        certifications: [],
        skills: [{ name: 'React', group: 'Frontend' }],
        projects: [],
        testimonials: [],
        openSource: [],
        stats: [],
        services: [],
        publications: []
      },
      run: (ask) => proposeCv({ config, text: 'Sam Example, React', ask })
    },
    {
      name: 'Edit with AI',
      reply: { items: [{ name: 'React', group: 'Languages' }] },
      run: (ask) =>
        propose({ config, scope: 'section', target: { sectionId: 'stack' }, instruction: 'Only React', ask })
    },
    {
      name: 'the bio skill',
      reply: { bio: ['I build web apps for small teams.'] },
      run: (ask) => runSkill(skill('rewrite-bio'), config, ask)
    },
    {
      name: 'the SEO skill',
      reply: {
        title: 'Sam Example - Developer',
        description: 'Sam Example builds web apps for small teams, from the database to the page.'
      },
      run: (ask) => runSkill(skill('fix-seo'), config, ask)
    },
    // A reply naming a project that is not there: the skill's own refusal, after the run.
    {
      name: 'the projects skill',
      reply: { items: [{ key: 'nope', description: 'A tool.' }] },
      run: (ask) => runSkill(skill('tighten-projects'), config, ask)
    },
    { name: 'the site kit', reply: { svg, alt: 'A green square' }, run: (ask) => askSvg('favicon', config, C, ask) },
    {
      name: 'the AI score',
      reply: { categories: { content: 80, seo: 70, accessibility: 90, design: 85 }, suggestions: [] },
      run: (ask) => review(config, ask)
    }
  ];
  const expected: Record<string, { ok: boolean; message?: RegExp }> = {
    'the projects skill': { ok: false, message: /unknown project "nope"/ }
  };

  it('covers every skill that needs AI', () => {
    expect(
      skills
        .filter((s) => s.needsAi)
        .map((s) => s.id)
        .sort()
    ).toEqual(['fix-seo', 'rewrite-bio', 'tighten-projects']);
  });

  it.each(['claude', 'codex'].flatMap((provider) => features.map((f) => [provider, f.name, f] as const)))(
    '%s: %s',
    async (provider, name, f) => {
      vi.stubEnv('ANTHROPIC_API_KEY', 'sk-ant-test-0123456789');
      vi.stubEnv('OPENAI_API_KEY', 'sk-test-0123456789');
      await writeSettings({ provider, providers: { [provider]: { connected: true } } });
      writeFileSync(path.join(dir, 'home', 'fake-reply.json'), JSON.stringify(f.reply));
      const sent: string[] = [];
      const ask: Ask = async (req) => {
        sent.push(req.system);
        const res = await handleAi(
          new Request('http://localhost:3301/api/ai', { method: 'POST', body: JSON.stringify({ provider, ...req }) })
        );
        const body = (await res.json()) as { result?: unknown; error?: string };
        return res.ok ? { ok: true, value: body.result } : { ok: false, message: body.error ?? '' };
      };
      const r = await f.run(ask);
      const want = expected[name] ?? { ok: true };
      expect(r.ok, r.message).toBe(want.ok);
      if (want.message) expect(r.message).toMatch(want.message);
      // One run of the program per request, each with that request's prompt, as the person's program and login.
      const runs = readFileSync(`${log}.all`, 'utf8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as { args: string[]; stdin: string; env: string[] });
      expect(runs).toHaveLength(sent.length);
      for (const [i, run] of runs.entries()) {
        expect(run.stdin).toContain(sent[i]!);
        expect(run.args[0]).toBe(provider === 'codex' ? 'exec' : '-p');
        const names = run.env.map((n) => n.toUpperCase());
        for (const key of ['ANTHROPIC_API_KEY', 'OPENAI_API_KEY']) expect(names).not.toContain(key);
      }
    }
  );
});

describe('Connect', () => {
  const put = (body: object) =>
    handleSettings(
      new Request('http://localhost:3301/api/settings', {
        method: 'PUT',
        headers: { host: 'localhost:3301', origin: 'http://localhost:3301' },
        body: JSON.stringify(body)
      })
    );

  it('checks that the program is installed and signed in, then saves the connection', async () => {
    const res = await put({ provider: 'claude', connect: true });
    const text = await res.text();
    expect(res.status).toBe(200);
    expect(JSON.parse(text).providers.find((p: { id: string }) => p.id === 'claude')).toMatchObject({ ready: true });
    // Only pass or fail: the login check's output (it names the account) is not passed on.
    expect(text).not.toContain('example.com');
    expect((await readSettings()).providers.claude).toEqual({ connected: true });
    expect((await put({ provider: 'claude', disconnect: true })).status).toBe(200);
    expect((await readSettings()).providers.claude).toEqual({});
  });

  it('not signed in, or not installed: the reason, and nothing saved', async () => {
    setMode('signed-out');
    let res = await put({ provider: 'codex', connect: true });
    expect(res.status).toBe(400);
    expect((await res.json()).error).toMatch(/Codex is not signed in. Run codex in a terminal/);
    vi.stubEnv('PATH', path.join(dir, 'nothing'));
    res = await put({ provider: 'claude', connect: true });
    expect((await res.json()).error).toMatch(/Claude is not installed/);
    expect(existsSync(path.join(dir, 'settings.json'))).toBe(false);
  });
});

describe('the model list of a program', () => {
  const models = async (provider: string) => {
    const res = await handleModels(
      new Request('http://localhost:3301/api/ai/models', { method: 'POST', body: JSON.stringify({ provider }) })
    );
    return { status: res.status, body: await res.json() };
  };

  it('Claude: the aliases its --help names; Codex: the slugs its catalog lists', async () => {
    await writeSettings({ providers: { claude: { connected: true }, codex: { connected: true } } });
    expect(await models('claude')).toEqual({ status: 200, body: { models: ['default', 'fable', 'opus', 'sonnet'] } });
    expect(await models('codex')).toEqual({ status: 200, body: { models: ['gpt-a'] } });
    expect(helpAliases('nothing here')).toEqual([]);
    expect(catalogSlugs('not json')).toBeNull();
  });

  it('needs Connect first', async () => {
    expect(await models('claude')).toMatchObject({ status: 400, body: { error: /Press Connect/ } });
  });
});
