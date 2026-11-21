import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { GET } from '../app/uploads/[name]/route';

const dir = mkdtempSync(path.join(tmpdir(), 'pf-uploads-'));
const before = process.env.PF_SITE_DIR;
beforeAll(() => {
  process.env.PF_SITE_DIR = dir;
  mkdirSync(path.join(dir, 'public', 'uploads'), { recursive: true });
  writeFileSync(path.join(dir, 'public', 'uploads', '0123456789abcdef.pdf'), '%PDF-1.4\n%%EOF\n');
  writeFileSync(path.join(dir, 'public', 'uploads', 'fedcba9876543210.pdf'), 'not a pdf at all');
  // 24 bytes: an MP4 box head, then the letters a to l.
  const mp4 = Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from('ftypisomabcdefghijkl')]);
  writeFileSync(path.join(dir, 'public', 'uploads', '00112233445566ff.mp4'), mp4);
});
afterAll(() => {
  if (before === undefined) delete process.env.PF_SITE_DIR;
  else process.env.PF_SITE_DIR = before;
  rmSync(dir, { recursive: true, force: true });
});

const get = (name: string, range?: string) =>
  GET(
    new Request(`http://localhost/uploads/${name}`, { headers: { host: 'localhost:3200', ...(range && { range }) } }),
    {
      params: Promise.resolve({ name })
    }
  );

describe('uploads route and the CV', () => {
  it('serves a stored PDF as application/pdf', async () => {
    const res = await get('0123456789abcdef.pdf');
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toBe('application/pdf');
  });
  it('does not serve a .pdf whose bytes are not a PDF, or a name the builder did not make', async () => {
    expect((await get('fedcba9876543210.pdf')).status).toBe(404);
    expect((await get('../secret.pdf')).status).toBe(404);
  });
});

describe('uploads route and a video', () => {
  const video = '00112233445566ff.mp4';
  it('sends the whole file without a range, and says it takes ranges', async () => {
    const res = await get(video);
    expect(res.status).toBe(200);
    expect(res.headers.get('Accept-Ranges')).toBe('bytes');
    expect(res.headers.get('Content-Length')).toBe('24');
    expect((await res.text()).length).toBe(24);
  });
  it('answers a range with 206 and only that slice', async () => {
    const res = await get(video, 'bytes=8-11');
    expect(res.status).toBe(206);
    expect(res.headers.get('Content-Range')).toBe('bytes 8-11/24');
    expect(res.headers.get('Content-Length')).toBe('4');
    expect(await res.text()).toBe('isom');
    expect(await (await get(video, 'bytes=20-')).text()).toBe('ijkl');
    expect(await (await get(video, 'bytes=-2')).text()).toBe('kl');
    expect((await get(video, 'bytes=22-99')).headers.get('Content-Range')).toBe('bytes 22-23/24');
  });
  it('answers 416 for a range past the end, and ignores a range that is not valid', async () => {
    const past = await get(video, 'bytes=24-');
    expect(past.status).toBe(416);
    expect(past.headers.get('Content-Range')).toBe('bytes */24');
    expect((await get(video, 'bytes=5-2')).status).toBe(200);
    expect((await get(video, 'bytes=0-1,4-5')).status).toBe(200);
  });
});
