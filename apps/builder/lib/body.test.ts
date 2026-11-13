import { describe, expect, it } from 'vitest';
import { readBody, readJson } from './body';

const post = (body: BodyInit, headers: Record<string, string> = {}) =>
  new Request('http://localhost:3200/api/site', { method: 'PUT', body, headers });

describe('readBody', () => {
  it('returns the bytes of a body within the limit', async () => {
    expect(new TextDecoder().decode((await readBody(post('hello'), 5))!)).toBe('hello');
    expect((await readBody(new Request('http://localhost:3200/', { method: 'POST' }), 5))!.length).toBe(0);
  });

  it('refuses by Content-Length before reading anything', async () => {
    let read = false;
    const stream = new ReadableStream<Uint8Array>(
      {
        pull(c) {
          read = true;
          c.enqueue(new Uint8Array(1));
          c.close();
        }
      },
      { highWaterMark: 0 }
    );
    const req = new Request('http://localhost:3200/', {
      method: 'POST',
      body: stream,
      headers: { 'content-length': '6' },
      duplex: 'half'
    } as RequestInit);
    expect(await readBody(req, 5)).toBeNull();
    expect(read).toBe(false);
  });

  it('stops reading a body that is larger than it said', async () => {
    let sent = 0;
    const stream = new ReadableStream<Uint8Array>({
      pull(c) {
        sent++;
        c.enqueue(new Uint8Array(1000));
      }
    });
    const req = new Request('http://localhost:3200/', { method: 'POST', body: stream, duplex: 'half' } as RequestInit);
    expect(await readBody(req, 2500)).toBeNull();
    // An endless body was cut off, not read to the end.
    expect(sent).toBeLessThan(10);
  });
});

describe('readJson', () => {
  it('gives the value, or the reply to send back', async () => {
    expect(await readJson(post('{"a":1}'), 100)).toEqual({ value: { a: 1 } });
    const large = await readJson(post('{"a":"' + 'x'.repeat(200) + '"}'), 100);
    expect('refused' in large && large.refused.status).toBe(413);
    const bad = await readJson(post('{ not json'), 100);
    expect('refused' in bad && bad.refused.status).toBe(400);
    expect('refused' in bad && (await bad.refused.json())).toEqual({ error: 'Not valid JSON' });
  });
});
