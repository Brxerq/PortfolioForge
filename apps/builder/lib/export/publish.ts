import { lstat } from 'node:fs/promises';
import path from 'node:path';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { readJson, send } from '../body';
import { findCommand, runCli, type CliResult, type Command } from '../ai/cli';
import { realBuild, type Build } from './build';
import { MARKER, readMarker, type Places } from './folder';
import { exportSite, locked, savedConfig } from './handler';
import { pagesUrl, repoName, sameUrl } from './pages-url';
import { owns } from './write';

// Publish: the site export, pushed to a public repo on the person's own GitHub account, with GitHub Pages on.
// It uses the person's installed `gh` (GitHub CLI) and `git` with gh's own login: no token is read or kept
// here. gh's output is not passed on (it may name the account); only the user name and id are read, to make
// the address and a no-reply commit email, so the person's own email is never published.

/** Why Publish cannot go on. The dialog shows each in the builder's language. */
export type PublishError =
  | 'noGh'
  | 'noGit'
  | 'signedOut'
  | 'badName'
  | 'address'
  | 'taken'
  | 'otherRepo'
  | 'rejected'
  | 'scope'
  | 'failed'
  | 'stopped';
/** The step a `failed` Publish stopped at. */
export type PublishStep = 'create' | 'pages' | 'files' | 'push';

/** Runs one program; kept to this type so the tests pass a fake gh and git. */
export type Run = (
  cmd: Command,
  args: string[],
  opts: { signal: AbortSignal; cwd?: string; stdin?: string; env?: Record<string, string> }
) => Promise<CliResult>;

export type Tools = { gh: Command | null; git: Command | null; run: Run };

const STEP_MS = 120_000;
const realRun: Run = (cmd, args, { signal, cwd, stdin, env }) =>
  runCli(cmd, {
    args: () => args,
    cwd,
    stdin,
    signal: AbortSignal.any([signal, AbortSignal.timeout(STEP_MS)]),
    // Never a prompt for a password or a pop-up sign-in: gh's login is the only one used.
    env: () => ({ GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never', GH_PROMPT_DISABLED: '1', ...env }),
    maxBytes: 1_000_000
  });
const realTools = (): Tools => ({ gh: findCommand('gh'), git: findCommand('git'), run: realRun });

type Account = { ok: true; login: string; id: string; gh: Command; git: Command } | { ok: false; error: PublishError };

/** Whether gh and git are installed and gh is signed in, and to whom. Only the user name and id are read. */
export async function account(tools: Tools, signal: AbortSignal): Promise<Account> {
  const { gh, git, run } = tools;
  if (!gh) return { ok: false, error: 'noGh' };
  if (!git) return { ok: false, error: 'noGit' };
  const r = await run(gh, ['api', 'user', '--jq', '[.login, .id] | @tsv'], { signal });
  if (!r.ok) return { ok: false, error: r.reason === 'stopped' ? 'stopped' : 'noGh' };
  const [login = '', id = ''] = r.stdout.trim().split('\t');
  if (r.code !== 0 || !/^[A-Za-z0-9-]{1,39}$/.test(login) || !/^\d{1,20}$/.test(id))
    return { ok: false, error: 'signedOut' };
  return { ok: true, login, id, gh, git };
}

/** The git credential helper that asks gh for its login, as `gh auth setup-git` writes it, for this run only. */
export function ghHelper(gh: Command): string | null {
  const parts = [gh.file, ...gh.prefix];
  if (parts.some((p) => p.includes("'"))) return null;
  return `!${parts.map((p) => `'${p.replace(/\\/g, '/')}'`).join(' ')} auth git-credential`;
}

const fail = (error: PublishError, extra: Record<string, string> = {}, status = 409) =>
  send({ error, ...extra }, status);
const failed = (step: PublishStep, r: CliResult) =>
  !r.ok && r.reason === 'stopped' ? fail('stopped', {}, 499) : fail('failed', { step }, 502);

/**
 * GET: whether Publish can run, and the GitHub user name. POST `{ repo }`: exports the saved site, then pushes
 * the export folder's files to `<login>/<repo>` (made public when new) and turns GitHub Pages on.
 */
export async function handlePublish(
  req: Request,
  tools: Tools = realTools(),
  build: Build = realBuild,
  places?: Places
): Promise<Response> {
  const who = await account(tools, req.signal);
  if (!who.ok) return fail(who.error, {}, who.error === 'stopped' ? 499 : 409);
  if (req.method === 'GET') return send({ login: who.login });
  const body = await readJson(req, 1_000);
  if ('refused' in body) return body.refused;
  const repo = (body.value as { repo?: unknown } | null)?.repo;
  if (!repoName(repo)) return fail('badName', {}, 400);
  return locked(() => publish(who, repo, tools.run, req.signal, build, places));
}

async function publish(
  who: Extract<Account, { ok: true }>,
  repo: string,
  run: Run,
  signal: AbortSignal,
  build: Build,
  places?: Places
): Promise<Response> {
  const { login, id, gh, git } = who;
  const url = pagesUrl(login, repo);
  // The site is built for the path of site.url, so it must be the Pages address (the dialog sets it first).
  const saved = await savedConfig();
  if ('error' in saved) return send({ error: saved.error }, 422);
  if (!sameUrl((saved.config as PortfolioConfig).site.url, url)) return fail('address', { url });
  const remote = `https://github.com/${login}/${repo}.git`;
  const helper = ghHelper(gh);
  if (!helper) return fail('noGh');

  const exported = await exportSite(signal, build, places);
  const out = (await exported.json()) as { dir?: string; error?: string };
  if (!exported.ok || !out.dir) return send(out, exported.status);
  const dir = out.dir;
  // Every git command names this folder's own .git: git never looks up to a repo that holds the folder.
  const g = (args: string[], stdin?: string) =>
    run(git, [`--git-dir=${path.join(dir, '.git')}`, `--work-tree=${dir}`, ...args], { signal, cwd: dir, stdin });

  const dotGit = await lstat(path.join(dir, '.git')).catch(() => null);
  const there = await run(gh, ['api', `repos/${login}/${repo}`, '--silent'], { signal });
  if (!there.ok) return failed('create', there);
  if (dotGit) {
    if (!dotGit.isDirectory()) return fail('otherRepo');
    const origin = await g(['config', '--get', 'remote.origin.url']);
    if (!origin.ok) return failed('files', origin);
    if (origin.stdout.trim() !== remote) return fail('otherRepo');
  } else {
    // A repo of that name this folder did not make is never written to.
    if (there.code === 0) return fail('taken', { repo });
    // The folder is tied to the repo before the repo is made, so a publish stopped after this goes on next time.
    const init = await run(git, ['init', '--initial-branch=main', dir], { signal, cwd: dir });
    if (!init.ok || init.code !== 0) return failed('files', init);
    const add = await g(['remote', 'add', 'origin', remote]);
    if (!add.ok || add.code !== 0) return failed('files', add);
  }
  if (there.code !== 0) {
    const made = await run(
      gh,
      ['repo', 'create', `${login}/${repo}`, '--public', '--description', 'Portfolio site made with PortfolioForge'],
      { signal }
    );
    if (!made.ok || made.code !== 0) return failed('create', made);
  }
  // Pages on with "GitHub Actions" as its source; the export's pages.yml then puts the site online on each push.
  const isOn = async () => {
    const r = await run(gh, ['api', `repos/${login}/${repo}/pages`, '--silent'], { signal });
    return r.ok && r.code === 0;
  };
  const turnOn = async () => {
    const r = await run(
      gh,
      ['api', '-X', 'POST', `repos/${login}/${repo}/pages`, '-f', 'build_type=workflow', '--silent'],
      { signal }
    );
    return r.ok && r.code === 0;
  };
  // GitHub may not turn Pages on for a repo with no commit yet: then it is turned on after the push.
  const pagesOn = (await isOn()) || (await turnOn());

  // The commit holds exactly the site files the export wrote (its marker lists them): never the GitHub README
  // folder, never other files in the folder.
  const written = [...Object.keys((await readMarker(dir)) ?? {}).filter((f) => owns('site', f)), MARKER];
  const found = await Promise.all(
    written.map((f) =>
      lstat(path.join(dir, f)).then(
        (i) => i.isFile(),
        () => false
      )
    )
  );
  const list = written.filter((_, i) => found[i]).join('\0');
  for (const step of [
    ['read-tree', '--empty'],
    ['add', '--pathspec-from-file=-', '--pathspec-file-nul']
  ]) {
    const r = await g(step, step[0] === 'add' ? list : undefined);
    if (!r.ok || r.code !== 0) return failed('files', r);
  }
  const same = await g(['diff', '--cached', '--quiet']);
  if (!same.ok) return failed('files', same);
  if (same.code !== 0) {
    const commit = await g([
      '-c',
      `user.name=${login}`,
      '-c',
      `user.email=${id}+${login}@users.noreply.github.com`,
      'commit',
      '--quiet',
      '--message',
      'Publish the portfolio site'
    ]);
    if (!commit.ok || commit.code !== 0) return failed('files', commit);
  }
  // Never a force push: a repo changed elsewhere is refused by GitHub, and the dialog says so.
  const push = await g([
    '-c',
    'credential.helper=',
    '-c',
    `credential.helper=${helper}`,
    'push',
    'origin',
    'HEAD:main'
  ]);
  if (!push.ok) return failed('push', push);
  if (push.code !== 0)
    // gh's login must be allowed to change workflow files (pages.yml); GitHub says so in its refusal.
    return /workflow.*scope|scope.*workflow/i.test(push.stderr)
      ? fail('scope')
      : /\[rejected\]|fetch first|non-fast-forward/i.test(push.stderr)
        ? fail('rejected')
        : failed('push', push);
  if (!pagesOn) {
    // Pages could not be turned on before the first push: on now, then the site workflow runs again.
    if (!(await turnOn())) return fail('failed', { step: 'pages' }, 502);
    // GitHub may not know the new workflow for a few seconds: try again, and say so when it never starts.
    for (let i = 0; ; i++) {
      const again = await run(gh, ['workflow', 'run', 'pages.yml', '--repo', `${login}/${repo}`, '--ref', 'main'], {
        signal
      });
      if (again.ok && again.code === 0) break;
      if (!again.ok || i === 4) return failed('pages', again);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
  return send({ url, actions: `https://github.com/${login}/${repo}/actions` });
}
