import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SECTION_KINDS, STYLE_OPTIONS, STYLE_PARTS } from '@portfolioforge/schema';

// The docs agents and people follow must not name files or scripts that do not exist.
const root = resolve(import.meta.dirname, '../..');
const DOCS = ['AGENTS.md', 'CONTRIBUTING.md', 'README.md', 'docs/tokens.md'];
// Made by a build or an upload, so a fresh clone does not have them.
const MADE_LATER = ['apps/site/out', 'apps/site/public/uploads'];
const scripts = Object.keys(JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')).scripts);

describe.each(DOCS)('%s', (doc) => {
  const text = readFileSync(resolve(root, doc), 'utf8');
  const spans = [...text.matchAll(/`([^`\n]+)`/g)].map((m) => m[1]!);
  const commands = [...spans, ...text.split('\n')].filter((s) => /^pnpm [a-z]/.test(s.trim()));

  it('names only files that exist', () => {
    const paths = spans
      .filter((s) => /^(apps|packages|scripts|tests|docs)\/[^\s<>*]+$/.test(s))
      .map((s) => s.replace(/\/$/, ''))
      .filter((s) => !MADE_LATER.includes(s));
    expect(paths.filter((p) => !existsSync(resolve(root, p)))).toEqual([]);
  });

  it.runIf(doc === 'AGENTS.md')('lists every section kind and every look.style option', () => {
    const kinds = text.match(/^- Section kinds: (.*)\.$/m)?.[1]?.match(/`[a-z-]+`/g);
    expect(kinds?.map((k) => k.slice(1, -1)).sort()).toEqual([...SECTION_KINDS].sort());
    for (const part of STYLE_PARTS)
      expect(text).toMatch(new RegExp(`\`${part}\`[^:\\n]*: ${STYLE_OPTIONS[part].join(', ')}\\n`));
  });

  it('names only pnpm scripts that exist', () => {
    const names = commands.map((c) => c.trim().split(/\s+/)[1]!).filter((n) => n !== 'install');
    expect(names.filter((n) => !scripts.includes(n))).toEqual([]);
  });
});
