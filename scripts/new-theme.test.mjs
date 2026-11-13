import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { newTheme } from './new-theme.mjs';

const repo = resolve(import.meta.dirname, '..');
// The real files, so the edits are tested on the real text.
const FILES = ['packages/schema/src/config.ts', 'packages/themes/src/index.ts'];
/** @type {string} */
let root = '';
/** @param {string} file */
const read = (file) => readFileSync(join(root, file), 'utf8');

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'pf-new-theme-'));
  for (const file of FILES) cpSync(join(repo, file), join(root, file));
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('pnpm new:theme', () => {
  it('adds the theme file and its registry line', () => {
    newTheme(root, 'terminal');
    expect(existsSync(join(root, 'packages/themes/src/terminal/theme.ts'))).toBe(true);
    expect(read('packages/themes/src/terminal/theme.ts')).toContain("id: 'terminal'");
    const index = read('packages/themes/src/index.ts');
    expect(index).toContain("import { terminal } from './terminal/theme';");
    expect(index).toContain('= { classic, terminal };');
  });

  it('refuses an id outside THEME_IDS or one that exists, and changes nothing', () => {
    const index = read('packages/themes/src/index.ts');
    expect(() => newTheme(root, 'neon')).toThrow('THEME_IDS');
    expect(() => newTheme(root, 'classic')).toThrow('already exists');
    expect(read('packages/themes/src/index.ts')).toBe(index);
  });
});
