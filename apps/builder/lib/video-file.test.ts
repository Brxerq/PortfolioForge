import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { isMp4, saveVideo } from './video-file';

/** The start of an MP4 file (an `ftyp` box), then `size` more bytes. */
const mp4 = (size: number) => Uint8Array.from([0, 0, 0, 24, ...Buffer.from('ftypisom'), ...new Array(size).fill(7)]);
const stream = (bytes: Uint8Array, chunk = 5) =>
  new ReadableStream<Uint8Array>({
    start(c) {
      for (let i = 0; i < bytes.length; i += chunk) c.enqueue(bytes.subarray(i, i + chunk));
      c.close();
    }
  });

describe('saveVideo', () => {
  let dir = '';
  beforeEach(() => {
    dir = mkdtempSync(path.join(tmpdir(), 'pf-video-'));
    process.env.PF_SITE_DIR = dir;
  });
  afterEach(() => {
    delete process.env.PF_SITE_DIR;
    rmSync(dir, { recursive: true, force: true });
  });

  it('writes an MP4 byte for byte under its hash name, once for the same bytes, in small chunks', async () => {
    const bytes = mp4(1000);
    const saved = await saveVideo(stream(bytes));
    expect(saved?.path).toMatch(/^uploads\/[a-f0-9]{16}\.mp4$/);
    expect(saved?.bytes).toBe(bytes.length);
    expect(new Uint8Array(readFileSync(path.join(dir, 'public', saved!.path)))).toEqual(bytes);
    expect(await saveVideo(stream(bytes, 3))).toEqual(saved);
    expect(readdirSync(path.join(dir, 'public', 'uploads'))).toHaveLength(1);
  });

  it('refuses bytes that are not an MP4 and leaves no file', async () => {
    expect(await saveVideo(stream(Uint8Array.from(Buffer.from('not a video at all'))))).toBeNull();
    expect(readdirSync(path.join(dir, 'public', 'uploads'))).toEqual([]);
    expect(isMp4(mp4(0))).toBe(true);
    expect(isMp4(Uint8Array.from([0, 0, 0]))).toBe(false);
  });
});
