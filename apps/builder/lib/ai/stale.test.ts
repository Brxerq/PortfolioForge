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
  for (const name of ['pf-ai-oldAB1', 'pf-ai-newAB1', 'pf-ai-notes', 'other-old', 'deep']) mkdirSync(at(name));
  mkdirSync(at('deep/pf-ai-oldAB1'));
  writeFileSync(at('pf-ai-oldAB1/reply.txt'), '{}');
  writeFileSync(at('pf-ai-fileAB'), 'x');
  const target = mkdtempSync(path.join(tmpdir(), 'pf-sweep-target-'));
  let link = false;
  try {
    symlinkSync(target, at('pf-ai-linkAB'), 'junction');
    link = true;
  } catch {
    // No right to make links here: that case is not checked.
  }
  for (const name of [
    'pf-ai-oldAB1',
    'pf-ai-notes',
    'other-old',
    'deep/pf-ai-oldAB1',
    'pf-ai-fileAB',
    ...(link ? ['pf-ai-linkAB'] : [])
  ])
    utimesSync(at(name), old, old);
  await sweepStale(dir, start - 1000);
  expect(existsSync(at('pf-ai-oldAB1'))).toBe(false);
  for (const name of ['pf-ai-newAB1', 'pf-ai-notes', 'other-old', 'deep/pf-ai-oldAB1', 'pf-ai-fileAB'])
    expect(existsSync(at(name))).toBe(true);
  if (link) expect(existsSync(target)).toBe(true);
  rmSync(target, { recursive: true, force: true });
  // A missing folder is not an error.
  await expect(sweepStale(at('missing'), start)).resolves.toBeUndefined();
});

it('a link inside a stale folder is removed, and what it points at stays', async () => {
  dir = mkdtempSync(path.join(tmpdir(), 'pf-sweep-'));
  const target = mkdtempSync(path.join(tmpdir(), 'pf-sweep-target-'));
  writeFileSync(path.join(target, 'keep.txt'), 'x');
  const run = path.join(dir, 'pf-ai-oldAB2');
  mkdirSync(path.join(run, 'work'), { recursive: true });
  // A junction on Windows needs no rights; elsewhere a symlink to a folder.
  symlinkSync(target, path.join(run, 'work', 'link'), process.platform === 'win32' ? 'junction' : 'dir');
  const old = new Date(Date.now() - 60_000);
  utimesSync(run, old, old);
  await sweepStale(dir, Date.now() - 1000);
  expect(existsSync(run)).toBe(false);
  expect(existsSync(path.join(target, 'keep.txt'))).toBe(true);
  rmSync(target, { recursive: true, force: true });
});
