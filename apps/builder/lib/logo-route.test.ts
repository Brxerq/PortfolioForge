import { describe, expect, it } from 'vitest';
import { POST } from '../app/api/logo/route';

const post = (body: string, headers: Record<string, string> = {}) =>
  new Request('http://localhost:3321/api/logo', {
    method: 'POST',
    body,
    headers: { host: 'localhost:3321', origin: 'http://localhost:3321', ...headers }
  });

describe('POST /api/logo', () => {
  it('answers only the builder page itself', async () => {
    expect((await POST(post('{}', { origin: 'https://evil.example.com' }))).status).toBe(403);
    expect((await POST(post('{}', { host: 'example.com' }))).status).toBe(403);
  });

  it('refuses a body over 1000 bytes and a missing domain, before any network', async () => {
    expect((await POST(post(JSON.stringify({ domain: 'a'.repeat(1000) })))).status).toBe(413);
    expect((await POST(post('{}'))).status).toBe(400);
    expect((await POST(post(JSON.stringify({ domain: 'http://example.com' })))).status).toBe(400);
  });
});
