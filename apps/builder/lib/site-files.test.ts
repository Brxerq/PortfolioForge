import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { writeAtomic } from './site-files';

let dir = '';
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe('writeAtomic', () => {
  // Two saves at once (a double click, two tabs) renamed onto the same file together; Windows refused one (EPERM).
  it('handles many writes to one file at once and leaves no side files', async () => {
    dir = mkdtempSync(path.join(tmpdir(), 'pf-write-'));
    const file = path.join(dir, 'portfolio.config.json');
    const texts = Array.from({ length: 30 }, (_, i) => `{"n":${i}}\n`);
    await Promise.all(texts.map((t) => writeAtomic(file, t)));
    expect(texts).toContain(readFileSync(file, 'utf8'));
    expect(readdirSync(dir)).toEqual(['portfolio.config.json']);
  });
});
