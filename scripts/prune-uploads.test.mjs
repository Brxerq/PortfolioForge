import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { pruneUploads } from './prune-uploads.mjs';

let dir = '';
afterEach(() => rm(dir, { recursive: true, force: true }));

describe('prune-uploads', () => {
  it('removes builder uploads the config does not list from the built site only', async () => {
    dir = await mkdtemp(path.join(tmpdir(), 'pf-prune-'));
    const out = path.join(dir, 'out', 'uploads');
    await mkdir(out, { recursive: true });
    const files = ['aaaaaaaaaaaaaaaa.webp', 'bbbbbbbbbbbbbbbb.mp4', 'cccccccccccccccc.pdf', 'dddddddddddddddd.webp'];
    for (const f of [...files, 'own-file.txt']) await writeFile(path.join(out, f), 'x');
    const config = {
      assets: { a: { path: 'uploads/aaaaaaaaaaaaaaaa.webp' }, b: { path: 'uploads/bbbbbbbbbbbbbbbb.mp4' } },
      site: { cv: { path: 'uploads/cccccccccccccccc.pdf' } }
    };
    await pruneUploads(config, out);
    expect((await readdir(out)).sort()).toEqual([
      'aaaaaaaaaaaaaaaa.webp',
      'bbbbbbbbbbbbbbbb.mp4',
      'cccccccccccccccc.pdf',
      'own-file.txt'
    ]);
  });

  it('knows the same upload names as the builder', async () => {
    const name = (/** @type {string} */ text) => /const NAME = (\/.*\/);/.exec(text)?.[1];
    const own = name(await readFile(new URL('./prune-uploads.mjs', import.meta.url), 'utf8'));
    const builder = name(await readFile(new URL('../apps/builder/lib/site-files.ts', import.meta.url), 'utf8'));
    expect(own).toBeTruthy();
    expect(own).toBe(builder);
  });

  it('does nothing when the build has no uploads folder', async () => {
    dir = await mkdtemp(path.join(tmpdir(), 'pf-prune-'));
    await expect(pruneUploads({ assets: {}, site: {} }, path.join(dir, 'none'))).resolves.toBeUndefined();
  });
});
