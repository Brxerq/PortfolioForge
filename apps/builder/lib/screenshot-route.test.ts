import { describe, expect, it, vi } from 'vitest';
import { POST } from '../app/api/screenshot/route';

// Chromium is "not installed": the route's real launcher gets Playwright's own error. No browser starts.
vi.mock('@playwright/test', () => ({
  chromium: {
    launch: async () => {
      throw new Error("browserType.launch: Executable doesn't exist at /home/hassaan/.cache/ms-playwright/chrome");
    }
  }
}));

const post = (body: string, headers: Record<string, string> = {}) =>
  new Request('http://localhost:3321/api/screenshot', {
    method: 'POST',
    body,
    headers: { host: 'localhost:3321', origin: 'http://localhost:3321', ...headers }
  });

describe('POST /api/screenshot', () => {
  it('answers only the builder page itself', async () => {
    expect((await POST(post('{}', { origin: 'https://evil.example.com' }))).status).toBe(403);
    expect((await POST(post('{}', { host: 'example.com' }))).status).toBe(403);
  });

  it('refuses a missing or bad link', async () => {
    expect((await POST(post('{}'))).status).toBe(400);
    expect((await POST(post(JSON.stringify({ link: 'http://example.com' })))).status).toBe(400);
    expect((await POST(post(JSON.stringify({ link: 'https://localhost:3200/' })))).status).toBe(400);
    expect((await POST(post(JSON.stringify({ link: 'a'.repeat(4000) })))).status).toBe(413);
  });

  it('gives the install line when Chromium is missing', async () => {
    const res = await POST(post(JSON.stringify({ link: 'https://example.com/' })));
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: 'Run pnpm exec playwright install chromium, then try again.' });
  });
});
