import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import type { CliResult, Command } from '../ai/cli';
import { MARKER } from './folder';
import { pagesUrl, repoFromUrl, repoName, sameUrl } from './pages-url';
import { ghHelper, handlePublish, type Run, type Tools } from './publish';
import { markerText } from './write';

// The export itself is tested in export.test.ts: here it is a stand-in that writes a marker and its files.
const state = vi.hoisted(() => ({ dir: '', url: '' as string | undefined, exportError: '' }));
vi.mock('./handler', async (importOriginal) => {
  const real = await importOriginal<typeof import('./handler')>();
  const { send } = await import('../body');
  return {
    ...real,
    savedConfig: async () => ({ config: { ...demoConfig, site: { ...demoConfig.site, url: state.url } } }),
    exportSite: async () => {
      if (state.exportError) return send({ error: state.exportError }, 500);
      const files = {
        'index.html': '<h1>Hassaan</h1>',
        '.github/workflows/pages.yml': 'on: push',
        'github-profile/README.md': '# Hassaan'
      };
      for (const [name, text] of Object.entries(files)) {
        mkdirSync(path.dirname(path.join(state.dir, name)), { recursive: true });
        writeFileSync(path.join(state.dir, name), text);
      }
      writeFileSync(path.join(state.dir, MARKER), markerText(files));
      return send({ dir: state.dir, files: 3, kept: [] });
    },
    exportReadme: async () => {
      const files = { 'github-profile/README.md': '# Hassaan', 'github-profile/cards/header-light.svg': '<svg/>' };
      for (const [name, text] of Object.entries(files)) {
        mkdirSync(path.dirname(path.join(state.dir, name)), { recursive: true });
        writeFileSync(path.join(state.dir, name), text);
      }
      writeFileSync(path.join(state.dir, MARKER), markerText({ 'index.html': '<h1>Hassaan</h1>', ...files }));
      return send({ dir: path.join(state.dir, 'github-profile'), files: 2, kept: [] });
    }
  };
});

const gh: Command = { file: 'C:\\Program Files\\GitHub CLI\\gh.exe', prefix: [] };
const git: Command = { file: '/usr/bin/git', prefix: [] };
const ok = (stdout = '', code = 0, stderr = ''): CliResult => ({ ok: true, code, stdout, stderr, files: {} });

type Call = { prog: 'gh' | 'git'; args: string[]; stdin?: string; cwd?: string };
/** A fake gh and git: `answer` picks each reply by the call, every call is kept in order. */
function fake(answer: (c: Call) => CliResult | undefined = () => undefined) {
  const calls: Call[] = [];
  const run: Run = async (cmd, args, { stdin, cwd }) => {
    const c: Call = { prog: cmd === gh ? 'gh' : 'git', args, stdin, cwd };
    calls.push(c);
    const given = answer(c);
    if (given) return given;
    if (c.prog === 'gh' && args[0] === 'api' && args[1] === 'user') return ok('hassaan\t42\n');
    // No repo of that name yet; Pages not on yet until it is turned on.
    if (c.prog === 'gh' && args[0] === 'api' && args.length === 3) return ok('', 1);
    // The staged files differ from the last commit.
    if (c.prog === 'git' && args.includes('diff')) return ok('', 1);
    return ok();
  };
  return { calls, tools: { gh, git, run } as Tools };
}

const request = (method: string, body?: unknown) =>
  new Request('http://localhost:4342/api/publish', {
    method,
    headers: { host: 'localhost:4342', origin: 'http://localhost:4342' },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
const answer = async (res: Response) => ({ status: res.status, body: (await res.json()) as Record<string, string> });
const line = (c: Call) =>
  [c.prog, ...c.args.filter((a) => !a.startsWith('--git-dir=') && !a.startsWith('--work-tree='))].join(' ');

let scratch = '';
beforeEach(() => {
  scratch = mkdtempSync(path.join(tmpdir(), 'pf-publish-test-'));
  state.dir = path.join(scratch, 'out');
  mkdirSync(state.dir);
  state.url = 'https://hassaan.github.io/portfolio/';
  state.exportError = '';
});
afterEach(() => rmSync(scratch, { recursive: true, force: true }));

describe('the GitHub Pages address', () => {
  it('takes GitHub repo names only', () => {
    for (const name of ['portfolio', 'my.site', 'a_b-c', 'hassaan.github.io']) expect(repoName(name)).toBe(true);
    for (const name of ['', '.', '..', 'a b', 'a/b', 'x.git', 'é', 'a'.repeat(101), 3])
      expect(repoName(name)).toBe(false);
  });

  it('is the root for <login>.github.io and /<repo>/ for any other repo', () => {
    expect(pagesUrl('Hassaan', 'portfolio')).toBe('https://hassaan.github.io/portfolio/');
    expect(pagesUrl('Hassaan', 'Hassaan.github.io')).toBe('https://hassaan.github.io/');
    expect(sameUrl('https://hassaan.github.io/portfolio', 'https://hassaan.github.io/portfolio/')).toBe(true);
    expect(sameUrl(undefined, 'https://hassaan.github.io/')).toBe(false);
    expect(repoFromUrl('https://hassaan.github.io/site/')).toBe('site');
    expect(repoFromUrl('https://hassaan.github.io')).toBe('hassaan.github.io');
    expect(repoFromUrl('https://example.com/x')).toBe('portfolio');
    expect(repoFromUrl(undefined)).toBe('portfolio');
  });

  it('gives git a helper that asks gh for its login, quoted for the shell git uses', () => {
    expect(ghHelper(gh)).toBe("!'C:/Program Files/GitHub CLI/gh.exe' auth git-credential");
    expect(ghHelper({ file: "/o'dd/gh", prefix: [] })).toBeNull();
  });
});

describe('Publish', () => {
  it('says when gh or git is missing or gh is signed out, and names the user when ready', async () => {
    const r = (tools: Tools) => handlePublish(request('GET'), tools).then(answer);
    expect((await r({ ...fake().tools, gh: null })).body.error).toBe('noGh');
    expect((await r({ ...fake().tools, git: null })).body.error).toBe('noGit');
    expect((await r(fake((c) => (c.args[1] === 'user' ? ok('', 4) : undefined)).tools)).body.error).toBe('signedOut');
    expect(await r(fake().tools)).toEqual({ status: 200, body: { login: 'hassaan' } });
  });

  it('refuses a bad name, and a site address that is not the Pages one, before anything is made', async () => {
    const { calls, tools } = fake();
    expect((await answer(await handlePublish(request('POST', { repo: 'a b' }), tools))).body.error).toBe('badName');
    state.url = 'https://example.com/';
    const res = await answer(await handlePublish(request('POST', { repo: 'portfolio' }), tools));
    expect(res.body).toEqual({ error: 'address', url: 'https://hassaan.github.io/portfolio/' });
    expect(calls.map(line)).toEqual(['gh api user --jq [.login, .id] | @tsv', 'gh api user --jq [.login, .id] | @tsv']);
  });

  it('never writes to a repo of that name it did not make', async () => {
    const { calls, tools } = fake((c) => (c.args[1] === 'repos/hassaan/portfolio' ? ok() : undefined));
    const res = await answer(await handlePublish(request('POST', { repo: 'portfolio' }), tools));
    expect(res.body).toEqual({ error: 'taken', repo: 'portfolio' });
    expect(calls.some((c) => c.args[0] === 'repo' || c.prog === 'git')).toBe(false);
  });

  it('makes a public repo, turns Pages on and pushes only the site files, with a no-reply email', async () => {
    const { calls, tools } = fake();
    const res = await answer(await handlePublish(request('POST', { repo: 'portfolio' }), tools));
    expect(res).toEqual({
      status: 200,
      body: { url: 'https://hassaan.github.io/portfolio/', actions: 'https://github.com/hassaan/portfolio/actions' }
    });
    const helper = "credential.helper=!'C:/Program Files/GitHub CLI/gh.exe' auth git-credential";
    expect(calls.map(line)).toEqual([
      'gh api user --jq [.login, .id] | @tsv',
      'gh api repos/hassaan/portfolio --silent',
      `git init --initial-branch=main ${state.dir}`,
      'git remote add origin https://github.com/hassaan/portfolio.git',
      'gh repo create hassaan/portfolio --public --description Portfolio site made with PortfolioForge',
      'gh api repos/hassaan/portfolio/pages --silent',
      'gh api -X POST repos/hassaan/portfolio/pages -f build_type=workflow --silent',
      'git read-tree --empty',
      'git add --pathspec-from-file=- --pathspec-file-nul',
      'git diff --cached --quiet',
      'git -c user.name=hassaan -c user.email=42+hassaan@users.noreply.github.com commit --quiet --message Publish the portfolio site',
      `git -c credential.helper= -c ${helper} push origin HEAD:main`
    ]);
    // Each git command names the export folder's own .git, so git never reaches a repo that holds the folder.
    for (const c of calls.filter((c) => c.prog === 'git' && c.args[0] !== 'init')) {
      expect(c.args[0]).toBe(`--git-dir=${path.join(state.dir, '.git')}`);
      expect(c.cwd).toBe(state.dir);
    }
    const staged = calls
      .find((c) => c.args.includes('--pathspec-file-nul'))!
      .stdin!.split('\0')
      .sort();
    expect(staged).toEqual(['.github/workflows/pages.yml', MARKER, 'index.html'].sort());
    expect(calls.some((c) => c.args.some((a) => /force|--no-verify/.test(a)))).toBe(false);
  });

  it('turns Pages on after the first push when GitHub would not before it, then runs the site workflow', async () => {
    let pushed = false;
    const { calls, tools } = fake((c) => {
      if (c.args.includes('push')) return ((pushed = true), ok());
      if (c.args.includes('POST')) return ok('', pushed ? 0 : 1);
      return undefined;
    });
    expect((await handlePublish(request('POST', { repo: 'portfolio' }), tools)).status).toBe(200);
    expect(calls.slice(-2).map(line)).toEqual([
      'gh api -X POST repos/hassaan/portfolio/pages -f build_type=workflow --silent',
      'gh workflow run pages.yml --repo hassaan/portfolio --ref main'
    ]);
  });

  it('says the Pages step failed when the site workflow never starts after Pages is turned on', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout'] });
    let pushed = false;
    const { calls, tools } = fake((c) => {
      if (c.args.includes('push')) return ((pushed = true), ok());
      if (c.args.includes('POST')) return ok('', pushed ? 0 : 1);
      if (c.args.includes('workflow')) return ok('', 1);
      return undefined;
    });
    let r: Response | undefined;
    const res = handlePublish(request('POST', { repo: 'portfolio' }), tools).then((x) => (r = x));
    // The 3 s waits between tries pass at once; file work between them still runs for real.
    while (!r) await vi.advanceTimersByTimeAsync(3000);
    await res;
    vi.useRealTimers();
    expect(r.status).toBe(502);
    expect(await r.json()).toEqual({ error: 'failed', step: 'pages' });
    expect(calls.filter((c) => c.args.includes('workflow'))).toHaveLength(5);
  });

  it('publishes again to its own repo, and refuses a folder that belongs to another', async () => {
    mkdirSync(path.join(state.dir, '.git'));
    const origin = (url: string) => (c: Call) => (c.args.includes('remote.origin.url') ? ok(`${url}\n`) : undefined);
    const other = fake(origin('https://github.com/hassaan/else.git'));
    expect((await answer(await handlePublish(request('POST', { repo: 'portfolio' }), other.tools))).body.error).toBe(
      'otherRepo'
    );
    const own = fake(
      (c) =>
        origin('https://github.com/hassaan/portfolio.git')(c) ?? (c.args[1]?.startsWith('repos/') ? ok() : undefined)
    );
    expect((await handlePublish(request('POST', { repo: 'portfolio' }), own.tools)).status).toBe(200);
    expect(own.calls.some((c) => c.args[0] === 'repo' || c.args[0] === 'init' || c.args.includes('POST'))).toBe(false);
  });

  it('makes the repo on the next press when a first publish stopped before GitHub made it', async () => {
    mkdirSync(path.join(state.dir, '.git'));
    const { calls, tools } = fake((c) =>
      c.args.includes('remote.origin.url') ? ok('https://github.com/hassaan/portfolio.git\n') : undefined
    );
    expect((await handlePublish(request('POST', { repo: 'portfolio' }), tools)).status).toBe(200);
    expect(calls.filter((c) => c.args[0] === 'repo' || c.args[0] === 'init').map(line)).toEqual([
      'gh repo create hassaan/portfolio --public --description Portfolio site made with PortfolioForge'
    ]);
  });

  it('names gh auth refresh when the gh login may not change workflow files', async () => {
    const said =
      ' ! [remote rejected] HEAD -> main (refusing to allow an OAuth App to create or update workflow `.github/workflows/pages.yml` without `workflow` scope)';
    const { tools } = fake((c) => (c.args.includes('push') ? ok('', 1, said) : undefined));
    expect((await answer(await handlePublish(request('POST', { repo: 'portfolio' }), tools))).body.error).toBe('scope');
  });

  it('says a push GitHub refused was refused, and passes an export problem on', async () => {
    const { tools } = fake((c) =>
      c.args.includes('push') ? ok('', 1, ' ! [rejected] HEAD -> main (fetch first)') : undefined
    );
    expect((await answer(await handlePublish(request('POST', { repo: 'portfolio' }), tools))).body.error).toBe(
      'rejected'
    );
    state.exportError = 'The site build failed. Run pnpm build:site in a terminal to see why.';
    const res = await answer(await handlePublish(request('POST', { repo: 'portfolio' }), fake().tools));
    expect(res).toEqual({ status: 500, body: { error: state.exportError } });
  });

  it('names the step that failed, without passing on what gh said', async () => {
    const { tools } = fake((c) => (c.args[0] === 'repo' ? ok('', 1, 'secret account detail') : undefined));
    const res = await answer(await handlePublish(request('POST', { repo: 'portfolio' }), tools));
    expect(res).toEqual({ status: 502, body: { error: 'failed', step: 'create' } });
  });

  describe('the GitHub profile README', () => {
    const profile = (replace?: boolean) => request('POST', { profile: true, ...(replace && { replace }) });
    // The profile repo hassaan/hassaan: `exists` gives its default branch, else gh says it is missing.
    const repoAnswer = (exists: boolean) => (c: Call) =>
      c.prog === 'gh' && c.args[1] === 'repos/hassaan/hassaan'
        ? exists
          ? ok('trunk\n')
          : ok('', 1, 'gh: Not Found (HTTP 404)')
        : undefined;

    it('makes a missing profile repo public and pushes only the README and its cards', async () => {
      const { calls, tools } = fake(repoAnswer(false));
      const res = await answer(await handlePublish(profile(), tools));
      expect(res).toEqual({ status: 200, body: { url: 'https://github.com/hassaan' } });
      const lines = calls.map(line);
      expect(lines).toContain(
        'gh repo create hassaan/hassaan --public --description GitHub profile README made with PortfolioForge'
      );
      expect(lines.some((l) => l.includes(' fetch '))).toBe(false);
      const add = calls.find((c) => c.args.includes('add') && c.args.includes('--pathspec-file-nul'))!;
      expect(add.stdin!.split('\0').sort()).toEqual(['README.md', 'cards/header-light.svg']);
      expect(add.cwd).toBe(path.join(state.dir, 'github-profile'));
      expect(lines.at(-1)).toMatch(/push origin HEAD:main$/);
      expect(calls.some((c) => c.args.some((a) => /force/.test(a)))).toBe(false);
    });

    it('asks before it replaces the README of a profile repo made elsewhere, then builds on what is there', async () => {
      const first = fake(repoAnswer(true));
      expect(await answer(await handlePublish(profile(), first.tools))).toEqual({
        status: 409,
        body: { error: 'profileExists', repo: 'hassaan' }
      });
      expect(first.calls.some((c) => c.prog === 'git')).toBe(false);

      const { calls, tools } = fake(repoAnswer(true));
      expect((await handlePublish(profile(true), tools)).status).toBe(200);
      const lines = calls.map(line);
      const at = (part: string) => lines.findIndex((l) => l.includes(part));
      expect(at('fetch --quiet origin trunk')).toBeGreaterThan(-1);
      expect(at('reset --quiet --mixed FETCH_HEAD')).toBeGreaterThan(at('fetch'));
      expect(at('rm -r --cached --quiet --ignore-unmatch -- README.md cards')).toBeGreaterThan(at('reset'));
      expect(lines.at(-1)).toMatch(/push origin HEAD:trunk$/);
    });

    it('stops when GitHub cannot say whether the profile repo exists, and makes no .git', async () => {
      const { calls, tools } = fake((c) =>
        c.prog === 'gh' && c.args[1] === 'repos/hassaan/hassaan' ? ok('', 1, 'gh: Bad Gateway (HTTP 502)') : undefined
      );
      expect(await answer(await handlePublish(profile(), tools))).toEqual({
        status: 502,
        body: { error: 'failed', step: 'create' }
      });
      expect(calls.some((c) => c.prog === 'git' || c.args.includes('create'))).toBe(false);
    });

    it('says GitHub refused the README when the profile repo changed meanwhile', async () => {
      const { tools } = fake((c) =>
        c.args.includes('push') ? ok('', 1, ' ! [rejected] HEAD -> main (fetch first)') : repoAnswer(false)(c)
      );
      expect(await answer(await handlePublish(profile(), tools))).toEqual({ status: 409, body: { error: 'rejected' } });
    });
  });
});
