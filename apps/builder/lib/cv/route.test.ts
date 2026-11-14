import { describe, expect, it } from 'vitest';
import { POST } from '../../app/api/cv/route';
import { CV_FILE_MAX } from './limits';

const post = (body: BodyInit, headers: Record<string, string> = {}) =>
  new Request('http://localhost:3321/api/cv', {
    method: 'POST',
    body,
    headers: { host: 'localhost:3321', origin: 'http://localhost:3321', ...headers }
  });

describe('POST /api/cv', () => {
  it('answers only the builder page itself', async () => {
    expect((await POST(post('x', { origin: 'https://evil.example.com' }))).status).toBe(403);
    expect((await POST(post('x', { host: 'example.com' }))).status).toBe(403);
  });

  it('refuses a file over 10 MB and a file that is not a PDF or .docx', async () => {
    expect((await POST(post(new Uint8Array(CV_FILE_MAX + 1)))).status).toBe(413);
    const other = await POST(post('plain text'));
    expect(other.status).toBe(415);
    expect(await other.json()).toEqual({ error: expect.stringContaining('paste the text') });
  });
});
