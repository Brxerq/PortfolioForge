import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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
    // Every id in THEME_IDS is built, so take the last one out of the copy first.
    const indexPath = join(root, 'packages/themes/src/index.ts');
    writeFileSync(
      indexPath,
      read('packages/themes/src/index.ts')
        .replace("import { studio } from './studio/theme';\n", '')
        .replace(', studio };', ' };')
    );
    expect(read('packages/themes/src/index.ts')).not.toContain('studio');
    newTheme(root, 'studio');
    expect(existsSync(join(root, 'packages/themes/src/studio/theme.ts'))).toBe(true);
    const file = read('packages/themes/src/studio/theme.ts');
    expect(file).toContain("id: 'studio'");
    // It starts with a page shell, so its page draws at once.
    expect(file).toContain('Shell: ClassicShell');
    const index = read('packages/themes/src/index.ts');
    expect(index).toContain("import { studio } from './studio/theme';");
    expect(index).toMatch(/= \{ classic, [a-z, ]*studio \};/);
  });

  it('refuses an id outside THEME_IDS or one that exists, and changes nothing', () => {
    const index = read('packages/themes/src/index.ts');
    expect(() => newTheme(root, 'neon')).toThrow('THEME_IDS');
    expect(() => newTheme(root, 'classic')).toThrow('already exists');
    expect(read('packages/themes/src/index.ts')).toBe(index);
  });
});
