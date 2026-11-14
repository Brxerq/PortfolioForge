import { existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, expect, it } from 'vitest';
import { sweepStale } from './stale';

let dir = '';
afterEach(() => rmSync(dir, { recursive: true, force: true }));

it('deletes only the pf-ai-* folders older than the start, directly in the temp folder', async () => {
  // Never the real temp folder: other builders and tests run there.
  dir = mkdtempSync(path.join(tmpdir(), 'pf-sweep-'));
  const start = Date.now();
  const old = new Date(start - 60_000);
  const at = (name: string) => path.join(dir, name);
  for (const name of ['pf-ai-old', 'pf-ai-new', 'other-old', 'deep']) mkdirSync(at(name));
  mkdirSync(at('deep/pf-ai-old'));
  writeFileSync(at('pf-ai-old/reply.txt'), '{}');
  writeFileSync(at('pf-ai-file'), 'x');
  const target = mkdtempSync(path.join(tmpdir(), 'pf-sweep-target-'));
  let link = false;
  try {
    symlinkSync(target, at('pf-ai-link'), 'junction');
    link = true;
  } catch {
    // No right to make links here: that case is not checked.
  }
  for (const name of ['pf-ai-old', 'other-old', 'deep/pf-ai-old', 'pf-ai-file', ...(link ? ['pf-ai-link'] : [])])
    utimesSync(at(name), old, old);
  await sweepStale(dir, start - 1000);
  expect(existsSync(at('pf-ai-old'))).toBe(false);
  for (const name of ['pf-ai-new', 'other-old', 'deep/pf-ai-old', 'pf-ai-file'])
    expect(existsSync(at(name))).toBe(true);
  if (link) expect(existsSync(target)).toBe(true);
  rmSync(target, { recursive: true, force: true });
  // A missing folder is not an error.
  await expect(sweepStale(at('missing'), start)).resolves.toBeUndefined();
});
