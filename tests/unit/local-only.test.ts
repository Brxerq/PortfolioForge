import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(import.meta.dirname, '../..');

describe('local only', () => {
  it('the site dev server listens on this computer only, as the builder does', () => {
    const scripts = (dir: string) =>
      (JSON.parse(readFileSync(resolve(root, dir, 'package.json'), 'utf8')) as { scripts: Record<string, string> })
        .scripts;
    expect(scripts('apps/site').dev).toMatch(/--hostname 127\.0\.0\.1\b/);
    expect(scripts('apps/builder').dev).toMatch(/--hostname 127\.0\.0\.1\b/);
  });

  // The author's private folders stay out of git in every clone, not only by a local .git/info/exclude.
  it.each(['compare/photo.png', '.audit/notes.md', '.taste-skill/x.md'])('.gitignore keeps %s out', (path) => {
    const out = execFileSync('git', ['check-ignore', '-v', '--no-index', path], { cwd: root, encoding: 'utf8' });
    expect(out).toMatch(/^\.gitignore:\d+:/);
  });
});
