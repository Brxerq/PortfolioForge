import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { newSection } from './new-section.mjs';

const repo = resolve(import.meta.dirname, '..');
// The real files, so the edits are tested on the real text.
const FILES = [
  'packages/schema/src/config.ts',
  'packages/schema/src/parse.ts',
  'packages/sections/src/index.ts',
  'apps/site/portfolio.config.json'
];
/** @type {string} */
let root = '';
/** @param {string} file */
const read = (file) => readFileSync(join(root, file), 'utf8');
/** @param {string} file */
const version = (file) =>
  Number(
    read(file)
      .match(/SCHEMA_VERSION = (\d+)|"schemaVersion": (\d+)/)
      ?.slice(1)
      .find(Boolean)
  );

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'pf-new-section-'));
  for (const file of FILES) cpSync(join(repo, file), join(root, file));
  cpSync(join(repo, 'packages/sections/src/services'), join(root, 'packages/sections/src/services'), {
    recursive: true
  });
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('pnpm new:section', () => {
  it('adds the files, the registry line, the kind and one schema version', () => {
    const before = version('packages/schema/src/config.ts');
    newSection(root, 'case-studies');
    for (const file of ['schema.ts', 'index.ts', 'variants/classic.tsx'])
      expect(existsSync(join(root, 'packages/sections/src/case-studies', file))).toBe(true);
    expect(read('packages/sections/src/case-studies/index.ts')).toContain("kind: 'case-studies'");
    const registry = read('packages/sections/src/index.ts');
    expect(registry).toContain("import { caseStudies } from './case-studies';");
    expect(registry).toMatch(/,\n {2}'case-studies': caseStudies\n\};/);
    const config = read('packages/schema/src/config.ts');
    expect(config).toMatch(
      new RegExp(`'gallery',\\n {2}// Added in schema version ${before + 1}\\.\\n {2}'case-studies'\\n\\] as const;`)
    );
    expect(version('packages/schema/src/config.ts')).toBe(before + 1);
    expect(version('apps/site/portfolio.config.json')).toBe(before + 1);
    expect(read('packages/schema/src/parse.ts')).toContain(
      `// v${before + 1} only adds the case-studies section kind.`
    );
  });

  it('a kind without dashes uses the short registry line', () => {
    newSection(root, 'awards');
    expect(read('packages/sections/src/index.ts')).toMatch(/,\n {2}awards\n\};/);
  });

  it('refuses a bad, taken or reserved name and changes nothing', () => {
    const config = read('packages/schema/src/config.ts');
    expect(() => newSection(root, 'Case Studies')).toThrow('lowercase');
    expect(() => newSection(root, 'services')).toThrow('already exists');
    expect(() => newSection(root, 'class')).toThrow('JavaScript word');
    expect(read('packages/schema/src/config.ts')).toBe(config);
  });
});
