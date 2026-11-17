import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { siteExtras, sitePath } from './index';

const withUrl = (url?: string): PortfolioConfig => ({ ...demoConfig, site: { ...demoConfig.site, url } });
const file = (config: PortfolioConfig, path: string) => siteExtras(config).find((f) => f.path === path)?.content ?? '';

describe('siteExtras', () => {
  it('gives DEPLOY.md first, then README, .gitignore, .gitattributes, .nojekyll and the Pages workflow', () => {
    expect(siteExtras(demoConfig).map((f) => f.path)).toEqual([
      'DEPLOY.md',
      'README.md',
      '.gitignore',
      '.gitattributes',
      '.nojekyll',
      '.github/workflows/pages.yml'
    ]);
  });

  it('README.md opens with the name as a heading: a # and a space', () => {
    expect(file(demoConfig, 'README.md')).toMatch(/^# Hassaan\n/);
  });

  it('DEPLOY.md starts the GitHub Pages steps with an empty public repo and an upload', () => {
    const deploy = file(demoConfig, 'DEPLOY.md');
    const steps = deploy.slice(deploy.indexOf('## GitHub Pages'));
    expect(steps).toMatch(
      /^## GitHub Pages[^\n]*\n\n1\. Create an empty public repo on GitHub, then upload this folder/
    );
    expect(deploy.indexOf('## GitHub Pages')).toBeLessThan(deploy.indexOf('## Netlify'));
  });

  it('DEPLOY.md says which files go online: the Pages workflow leaves out only the files it names', () => {
    const deploy = file(demoConfig, 'DEPLOY.md');
    expect(deploy).toContain('any other file you put in this folder goes online too');
    // The list it names is the workflow's own tar --exclude list.
    const workflow = file(demoConfig, '.github/workflows/pages.yml');
    const excluded = [...workflow.matchAll(/--exclude=\.\/(\S+)/g)].map((m) => m[1]!).filter((p) => p !== '_site');
    expect(deploy).toContain(`without ${excluded.map((p) => `\`${p}\``).join(', ')}.`);
    expect(deploy).toContain('serve the whole folder: every file in it goes online');
  });

  it('DEPLOY.md names the repo the sub-path needs', () => {
    expect(file(withUrl('https://hassaan.github.io/folio'), 'DEPLOY.md')).toContain('the repo must be named `folio`');
    expect(file(withUrl('https://example.com'), 'DEPLOY.md')).toContain('the root of a host');
    expect(file(withUrl(undefined), 'DEPLOY.md')).toContain('no site address');
  });

  it('the workflow deploys the files as they are: no install, no build', () => {
    const yml = file(demoConfig, '.github/workflows/pages.yml');
    const uses = [...yml.matchAll(/uses: (\S+)@(\S+)/g)].map((m) => [m[1], m[2]]);
    expect(uses.map(([a]) => a)).toEqual([
      'actions/checkout',
      'actions/configure-pages',
      'actions/upload-pages-artifact',
      'actions/deploy-pages'
    ]);
    // Each pinned to a full commit, its tag in a comment.
    for (const [, ref] of uses) expect(ref).toMatch(/^[a-f0-9]{40}$/);
    expect(yml.match(/@[a-f0-9]{40} # v\d+\.\d+\.\d+\n/g)).toHaveLength(4);
    expect(yml).toMatch(/path: _site\n/);
    expect(yml).not.toMatch(/path: \.\n/);
    expect(yml).not.toMatch(/pnpm|npm |build/);
  });

  it('the workflow uploads only the site: not the notes, the marker or the repo files', () => {
    const yml = file(demoConfig, '.github/workflows/pages.yml');
    const copy = /^ +tar -cf - (.*) \. \| tar -xf - -C _site$/m.exec(yml)?.[1] ?? '';
    const left = copy.split(' ').map((a) => a.replace(/^--exclude=\.\//, ''));
    for (const p of [
      '_site',
      '.git',
      '.github',
      'DEPLOY.md',
      'README.md',
      '.portfolioforge-export',
      '.gitattributes',
      '.gitignore',
      'github-profile'
    ])
      expect(left).toContain(p);
    expect(left).not.toContain('index.html');
  });

  it('.gitattributes keeps every file as it is, so a clone keeps the bytes the marker lists', () => {
    expect(file(demoConfig, '.gitattributes')).toBe('* -text\n');
  });

  it('the same config gives the same files', () => {
    expect(siteExtras(demoConfig)).toEqual(siteExtras(structuredClone(demoConfig)));
  });
});

describe('sitePath', () => {
  it('is the path part of the address, with one leading slash and none at the end', () => {
    expect(sitePath(undefined)).toBe('');
    expect(sitePath('https://example.com')).toBe('');
    expect(sitePath('https://example.com/')).toBe('');
    expect(sitePath('https://hassaan.github.io/folio/')).toBe('/folio');
    expect(sitePath('https://hassaan.github.io/a/b')).toBe('/a/b');
  });
});

describe('packages/export', () => {
  it('has no file git does not track: an export file left out of a commit would be missing from a clone', () => {
    const root = fileURLToPath(new URL('../../', import.meta.url));
    const untracked = execFileSync('git', ['ls-files', '--others', '--exclude-standard', '--', '.'], {
      cwd: root,
      encoding: 'utf8'
    });
    expect(untracked.trim()).toBe('');
  });
});
