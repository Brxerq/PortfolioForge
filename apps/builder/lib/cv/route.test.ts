import { describe, expect, it } from 'vitest';
import { POST } from '../../app/api/cv/route';
import { CV_FILE_MAX } from './limits';

const post = (body: BodyInit, headers: Record<string, string> = {}) =>
  new Request('http://localhost:3321/api/cv', {
    method: 'POST',
    body,
    headers: { host: 'localhost:3321', origin: 'http://localhost:3321', ...headers },
    duplex: 'half'
  } as RequestInit);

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

  it('a streamed body with no Content-Length is cut off past 10 MB', async () => {
    let sent = 0;
    const chunk = new Uint8Array(1024 * 1024);
    const body = new ReadableStream<Uint8Array>({
      pull(c) {
        sent += chunk.length;
        if (sent > CV_FILE_MAX * 3) c.close();
        else c.enqueue(chunk);
      }
    });
    const req = post(body);
    expect(req.headers.get('content-length')).toBeNull();
    expect((await POST(req)).status).toBe(413);
    // It stopped reading soon after the limit, not at the end of the stream.
    expect(sent).toBeLessThan(CV_FILE_MAX * 2);
  });
});
