import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { blankMetadata, isMp4, saveVideo } from './video-file';

/** The start of an MP4 file (an `ftyp` box), then `size` more bytes. */
const mp4 = (size: number) => Uint8Array.from([0, 0, 0, 24, ...Buffer.from('ftypisom'), ...new Array(size).fill(7)]);
const stream = (bytes: Uint8Array, chunk = 5) =>
  new ReadableStream<Uint8Array>({
    start(c) {
      for (let i = 0; i < bytes.length; i += chunk) c.enqueue(bytes.subarray(i, i + chunk));
      c.close();
    }
  });

/** One MP4 box: a 4-byte size, its type, then its content; `wide` writes the 64-bit size form. */
const box = (type: string, ...content: Uint8Array[]) => {
  const body = Buffer.concat(content);
  const head = Buffer.alloc(8);
  head.writeUInt32BE(8 + body.length);
  head.write(type, 4, 'latin1');
  return Buffer.concat([head, body]);
};
const wideBox = (type: string, body: Uint8Array) => {
  const head = Buffer.alloc(16);
  head.writeUInt32BE(1);
  head.write(type, 4, 'latin1');
  head.writeBigUInt64BE(BigInt(16 + body.length), 8);
  return Buffer.concat([head, body]);
};
const GPS = '+12.3456+065.4321/';

describe('blankMetadata', () => {
  it('turns udta and meta into free boxes of the same size, zeroed, and leaves every other byte', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'pf-mp4-'));
    try {
      const mvhd = box('mvhd', Buffer.alloc(20, 5));
      const udta = box('udta', box('©xyz', Buffer.from(GPS)));
      const trak = box('trak', box('tkhd', Buffer.alloc(12, 6)), box('meta', Buffer.from('Phone Model X')));
      const mdat = box('mdat', Buffer.alloc(40, 9));
      const top = wideBox('meta', Buffer.from('2026-01-31 home'));
      const bytes = Buffer.concat([box('ftyp', Buffer.from('isom')), box('moov', mvhd, udta, trak), mdat, top]);
      const file = path.join(dir, 'v.mp4');
      writeFileSync(file, bytes);
      await blankMetadata(file);
      const out = readFileSync(file);
      expect(out.length).toBe(bytes.length);
      const text = out.toString('latin1');
      for (const gone of ['udta', 'meta', 'xyz', GPS, 'Phone', 'home']) expect(text).not.toContain(gone);
      const udtaAt = bytes.indexOf('udta') - 4;
      expect(out.readUInt32BE(udtaAt)).toBe(udta.length);
      expect(text.slice(udtaAt + 4, udtaAt + 8)).toBe('free');
      expect(out.subarray(udtaAt + 8, udtaAt + udta.length).every((b) => b === 0)).toBe(true);
      // The wide box keeps its 64-bit size; the movie header, track header and media stay as they were.
      expect(out.subarray(out.length - top.length, out.length - top.length + 16)).toEqual(
        Buffer.concat([top.subarray(0, 4), Buffer.from('free'), top.subarray(8, 16)])
      );
      for (const kept of [mvhd, mdat, box('tkhd', Buffer.alloc(12, 6))])
        expect(out.indexOf(kept)).toBe(bytes.indexOf(kept));
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('blanks an XMP uuid box at the file root and in the movie, and keeps any other uuid box', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'pf-mp4-'));
    try {
      const xmpId = Buffer.from('be7acfcb97a942e89c71999491e3afac', 'hex');
      const xmp = (where: string) =>
        Buffer.from(`<x:xmpmeta><exif:GPSLatitude>48,51.4N</exif:GPSLatitude><!--${where}--></x:xmpmeta>`);
      const other = box('uuid', Buffer.alloc(16, 3), Buffer.from('keep me'));
      const inMoov = box('uuid', xmpId, xmp('movie'));
      const atRoot = wideBox('uuid', Buffer.concat([xmpId, xmp('root')]));
      const bytes = Buffer.concat([
        box('ftyp', Buffer.from('isom')),
        atRoot,
        box('moov', box('mvhd', Buffer.alloc(20, 5)), inMoov),
        other,
        box('mdat', Buffer.alloc(40, 9))
      ]);
      const file = path.join(dir, 'v.mp4');
      writeFileSync(file, bytes);
      await blankMetadata(file);
      const out = readFileSync(file);
      expect(out.length).toBe(bytes.length);
      const text = out.toString('latin1');
      for (const gone of ['GPS', '48,51.4N', 'xmpmeta', 'movie', 'root']) expect(text).not.toContain(gone);
      expect(out.indexOf(xmpId)).toBe(-1);
      const at = bytes.indexOf(inMoov);
      expect(out.readUInt32BE(at)).toBe(inMoov.length);
      expect(text.slice(at + 4, at + 8)).toBe('free');
      expect(out.indexOf(other)).toBe(bytes.indexOf(other));
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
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

  it('writes an MP4 as sent, with its location boxes blanked, under its hash name, once for the same bytes, in small chunks', async () => {
    const bytes = mp4(1000);
    const saved = await saveVideo(stream(bytes));
    expect(saved?.path).toMatch(/^uploads\/[a-f0-9]{16}\.mp4$/);
    expect(saved?.bytes).toBe(bytes.length);
    expect(new Uint8Array(readFileSync(path.join(dir, 'public', saved!.path)))).toEqual(bytes);
    expect(await saveVideo(stream(bytes, 3))).toEqual(saved);
    expect(readdirSync(path.join(dir, 'public', 'uploads'))).toHaveLength(1);
  });

  it('saves a video without its location', async () => {
    const bytes = Buffer.concat([
      box('ftyp', Buffer.from('isom')),
      box('moov', box('udta', box('©xyz', Buffer.from(GPS)))),
      box('mdat', Buffer.alloc(10, 9))
    ]);
    const saved = await saveVideo(stream(Uint8Array.from(bytes)));
    const out = readFileSync(path.join(dir, 'public', saved!.path));
    expect(out.length).toBe(bytes.length);
    expect(out.toString('latin1')).not.toContain(GPS);
  });

  it('refuses bytes that are not an MP4 and leaves no file', async () => {
    expect(await saveVideo(stream(Uint8Array.from(Buffer.from('not a video at all'))))).toBeNull();
    expect(readdirSync(path.join(dir, 'public', 'uploads'))).toEqual([]);
    expect(isMp4(mp4(0))).toBe(true);
    expect(isMp4(Uint8Array.from([0, 0, 0]))).toBe(false);
    for (const brand of ['avif', 'heic', 'M4A ', 'qt  '])
      expect(isMp4(Uint8Array.from([0, 0, 0, 24, ...Buffer.from(`ftyp${brand}`)]))).toBe(false);
  });
});
