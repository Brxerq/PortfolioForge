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
});
afterAll(() => {
  if (before === undefined) delete process.env.PF_SITE_DIR;
  else process.env.PF_SITE_DIR = before;
  rmSync(dir, { recursive: true, force: true });
});

const get = (name: string) =>
  GET(new Request(`http://localhost/uploads/${name}`, { headers: { host: 'localhost:3200' } }), {
    params: Promise.resolve({ name })
  });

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
