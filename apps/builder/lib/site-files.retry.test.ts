import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

// Windows refuses a rename or a read for a moment while another program has the file open.
const fails = vi.hoisted(() => ({ codes: [] as string[], reads: [] as string[] }));
vi.mock('node:fs/promises', async (real) => {
  const fs = await real<typeof import('node:fs/promises')>();
  return {
    ...fs,
    rename: async (from: string, to: string) => {
      const code = fails.codes.shift();
      if (code) throw Object.assign(new Error(code), { code });
      return fs.rename(from, to);
    },
    readFile: async (...args: Parameters<typeof fs.readFile>) => {
      const code = fails.reads.shift();
      if (code) throw Object.assign(new Error(code), { code });
      return fs.readFile(...args);
    }
  };
});
const { readText, writeAtomic } = await import('./site-files');

let dir = '';
afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
  fails.codes = [];
  fails.reads = [];
});
const setup = () => {
  dir = mkdtempSync(path.join(tmpdir(), 'pf-retry-'));
  return path.join(dir, 'portfolio.config.json');
};

describe('writeAtomic when the file is busy', () => {
  it('tries again and writes the file', async () => {
    const file = setup();
    fails.codes = ['EPERM', 'EBUSY'];
    await writeAtomic(file, 'ok');
    expect(readFileSync(file, 'utf8')).toBe('ok');
    expect(readdirSync(dir)).toEqual(['portfolio.config.json']);
  });
  it('gives up after about a second and leaves no side file', async () => {
    const file = setup();
    fails.codes = Array(20).fill('EPERM');
    await expect(writeAtomic(file, 'no')).rejects.toThrow('EPERM');
    expect(readdirSync(dir)).toEqual([]);
  });
  it('does not try again for other errors', async () => {
    const file = setup();
    fails.codes = ['ENOENT', 'ENOENT'];
    await expect(writeAtomic(file, 'no')).rejects.toThrow('ENOENT');
    expect(fails.codes).toEqual(['ENOENT']);
  });
});

describe('readText when the file is busy', () => {
  it('tries again, so a busy file does not look like no saved site', async () => {
    const file = setup();
    await writeAtomic(file, 'saved');
    fails.reads = ['EBUSY', 'EPERM'];
    expect(await readText(file)).toBe('saved');
  });
  it('a missing file fails at once', async () => {
    const file = setup();
    fails.reads = ['ENOENT', 'ENOENT'];
    await expect(readText(file)).rejects.toThrow('ENOENT');
    expect(fails.reads).toEqual(['ENOENT']);
  });
});
