import { describe, expect, it } from 'vitest';
import { refuse } from './guard';
import { GIF_TOO_BIG, MAX_BYTES, gifProblem, inspectImage, isGif, stripGifMeta } from './image-bytes';

const bytes = (...parts: (number[] | string)[]) =>
  Uint8Array.from(parts.flatMap((p) => (typeof p === 'string' ? [...p].map((c) => c.charCodeAt(0)) : p)));
const be32 = (n: number) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
const chunk = (type: string, data: number[]) => [...be32(data.length), ...bytes(type), ...data, 0, 0, 0, 0];
const PNG_SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const ihdr = chunk('IHDR', [...be32(40), ...be32(30), 8, 6, 0, 0, 0]);

describe('inspectImage', () => {
  it('reads a PNG size from the bytes', () => {
    expect(inspectImage(bytes(PNG_SIG, ihdr, chunk('IEND', [])))).toEqual({ ext: 'png', width: 40, height: 30 });
  });

  it('refuses a PNG with an eXIf chunk', () => {
    expect(inspectImage(bytes(PNG_SIG, ihdr, chunk('eXIf', [1, 2, 3, 4]), chunk('IEND', [])))).toBeNull();
  });

  it('reads a JPEG size and refuses one with Exif', () => {
    const sof = [0xff, 0xc0, 0, 11, 8, 0, 20, 0, 10, 1, 1, 0x11, 0];
    expect(inspectImage(bytes([0xff, 0xd8], sof))).toEqual({ ext: 'jpg', width: 10, height: 20 });
    const exif = [0xff, 0xe1, 0, 8, ...bytes('Exif'), 0, 0];
    expect(inspectImage(bytes([0xff, 0xd8], exif, sof))).toBeNull();
  });

  it('reads a GIF size', () => {
    expect(inspectImage(bytes('GIF89a', [7, 0, 5, 0, 0, 0]))).toEqual({ ext: 'gif', width: 7, height: 5 });
    expect(inspectImage(bytes('GIF87a', [7, 0, 5, 0, 0, 0]))).toEqual({ ext: 'gif', width: 7, height: 5 });
  });

  it('refuses a GIF with a wrong signature or a side over 4000', () => {
    expect(inspectImage(bytes('GIFxxx', [7, 0, 5, 0, 0, 0]))).toBeNull();
    // 4000 = 0x0fa0, 4001 = 0x0fa1, little-endian.
    expect(inspectImage(bytes('GIF89a', [0xa0, 0x0f, 5, 0]))).toEqual({ ext: 'gif', width: 4000, height: 5 });
    expect(inspectImage(bytes('GIF89a', [0xa1, 0x0f, 5, 0]))).toBeNull();
    expect(inspectImage(bytes('GIF89a', [5, 0, 0xa1, 0x0f]))).toBeNull();
  });

  it('says when a GIF is too big to store as it is', () => {
    const head = bytes('GIF89a', [0xa0, 0x0f, 0xa0, 0x0f]);
    expect(isGif(head)).toBe(true);
    expect(isGif(bytes(PNG_SIG))).toBe(false);
    expect(gifProblem(head, MAX_BYTES)).toBeNull();
    expect(gifProblem(head, MAX_BYTES + 1)).toBe(GIF_TOO_BIG);
    expect(gifProblem(bytes('GIF89a', [0xa1, 0x0f, 5, 0]), 100)).toBe(GIF_TOO_BIG);
    expect(gifProblem(bytes('GIF89a', [0, 0, 5, 0]), 100)).toBe(GIF_TOO_BIG);
    expect(GIF_TOO_BIG).toBe('GIF too big: max 5 MB and 4000 px a side');
  });

  it('reads a lossless WebP and refuses an EXIF chunk', () => {
    const bits = (99 | (49 << 14)) >>> 0; // 100 x 50
    const vp8l = [0x2f, bits & 255, (bits >>> 8) & 255, (bits >>> 16) & 255, bits >>> 24];
    const riff = (...chunks: number[][]) => bytes('RIFF', [0, 0, 0, 0], 'WEBP', ...chunks);
    const le = (n: number) => [n & 255, (n >>> 8) & 255, 0, 0];
    const body = [...bytes('VP8L'), ...le(vp8l.length), ...vp8l, 0];
    expect(inspectImage(riff(body))).toEqual({ ext: 'webp', width: 100, height: 50 });
    expect(inspectImage(riff(body, [...bytes('EXIF'), ...le(2), 1, 2]))).toBeNull();
  });

  it('refuses text, SVG, empty input and huge sizes', () => {
    expect(inspectImage(bytes('<svg xmlns="http://www.w3.org/2000/svg"/>'))).toBeNull();
    expect(inspectImage(new Uint8Array())).toBeNull();
    const huge = chunk('IHDR', [...be32(9000), ...be32(10), 8, 6, 0, 0, 0]);
    expect(inspectImage(bytes(PNG_SIG, huge))).toBeNull();
  });
});

describe('refuse', () => {
  const req = (host: string, init: RequestInit & { origin?: string } = {}) =>
    new Request('http://x/api/site', {
      method: init.method ?? 'GET',
      headers: { host, ...(init.origin ? { origin: init.origin } : {}) }
    });

  it('lets local reads through and blocks other hosts', () => {
    expect(refuse(req('localhost:3200'))).toBeNull();
    expect(refuse(req('127.0.0.1:3200'))).toBeNull();
    expect(refuse(req('evil.example.com'))?.status).toBe(403);
  });

  it('needs a matching Origin for writes', () => {
    expect(refuse(req('localhost:3200', { method: 'PUT' }))?.status).toBe(403);
    expect(refuse(req('localhost:3200', { method: 'PUT', origin: 'http://evil.example.com' }))?.status).toBe(403);
    expect(refuse(req('localhost:3200', { method: 'PUT', origin: 'http://localhost:3200' }))).toBeNull();
  });
});

describe('stripGifMeta', () => {
  // 1x1 GIF: header, screen with a 2-colour table, a comment, an app block, the loop block, one frame, trailer.
  const head = bytes('GIF89a', [1, 0, 1, 0, 0x80, 0, 0], [0, 0, 0, 255, 255, 255]);
  const comment = bytes([0x21, 0xfe, 5], 'hello', [0]);
  const xmp = bytes([0x21, 0xff, 11], 'XMP DataXMP', [3, 1, 2, 3, 0]);
  const loop = bytes([0x21, 0xff, 11], 'NETSCAPE2.0', [3, 1, 0, 0, 0]);
  const gce = bytes([0x21, 0xf9, 4, 0, 10, 0, 0, 0]);
  const frame = bytes([0x2c, 0, 0, 0, 0, 1, 0, 1, 0, 0, 2, 2, 0x44, 0x01, 0]);
  const end = bytes([0x3b]);
  const join = (...p: Uint8Array[]) => Uint8Array.from(p.flatMap((x) => [...x]));

  it('drops comments and app blocks but keeps the loop count and frames', () => {
    expect(stripGifMeta(join(head, comment, xmp, loop, gce, frame, end))).toEqual(join(head, loop, gce, frame, end));
  });

  it('leaves a clean GIF byte for byte', () => {
    const clean = join(head, loop, gce, frame, end);
    expect(stripGifMeta(clean)).toEqual(clean);
  });

  it('refuses a cut-off GIF', () => {
    expect(stripGifMeta(join(head, gce, frame.subarray(0, 8)))).toBeNull();
  });
});
