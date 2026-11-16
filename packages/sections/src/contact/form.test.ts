import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SECTION_EN } from '@portfolioforge/themes';
import { ContactForm, HONEYPOT, sendForm, splitAction } from './form';

const data = (o: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  return f;
};
const mock = (impl: () => Promise<{ ok: boolean }>) => {
  const fn = vi.fn(impl);
  vi.stubGlobal('fetch', fn);
  return fn;
};
afterEach(() => vi.unstubAllGlobals());

describe('contact form post', () => {
  it('moves the key from the address to the body and asks for JSON', async () => {
    const fn = mock(async () => ({ ok: true }));
    const r = await sendForm('https://api.web3forms.com/submit?access_key=k1', data({ name: 'Ann', message: 'Hi' }));
    expect(r).toBe('sent');
    const [url, init] = fn.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api.web3forms.com/submit');
    expect((init.headers as Record<string, string>).Accept).toBe('application/json');
    const body = init.body as FormData;
    expect(body.get('access_key')).toBe('k1');
    expect(body.get('name')).toBe('Ann');
  });
  it('fails on a bad status and on a network error', async () => {
    mock(async () => ({ ok: false }));
    expect(await sendForm('https://formspree.io/f/abc', data({ name: 'A' }))).toBe('failed');
    mock(async () => {
      throw new Error('offline');
    });
    expect(await sendForm('https://getform.io/f/abc', data({ name: 'A' }))).toBe('failed');
  });
  it('pretends success for a filled honeypot and sends nothing', async () => {
    const fn = mock(async () => ({ ok: true }));
    expect(await sendForm('https://formspree.io/f/abc', data({ [HONEYPOT]: 'spam' }))).toBe('sent');
    expect(fn).not.toHaveBeenCalled();
  });
  it('a query parameter never replaces a visitor field', async () => {
    const fn = mock(async () => ({ ok: true }));
    await sendForm('https://getform.io/f/abc?name=Owner&key=k', data({ name: 'Ann' }));
    const body = (fn.mock.calls[0] as unknown as [string, RequestInit])[1].body as FormData;
    expect(body.get('name')).toBe('Ann');
    expect(body.get('key')).toBe('k');
  });
  it('a bad address is a failed send, not an error', async () => {
    const fn = mock(async () => ({ ok: true }));
    expect(await sendForm('not a url', data({ name: 'A' }))).toBe('failed');
    expect(fn).not.toHaveBeenCalled();
  });
  it('keeps visitor words out of the address', () => {
    expect(splitAction('https://formspree.io/f/abc')).toEqual({ url: 'https://formspree.io/f/abc', extra: [] });
  });
});

describe('contact form markup', () => {
  const html = (action?: string) =>
    renderToStaticMarkup(createElement(ContactForm, { email: 'me@example.com', t: SECTION_EN, action }));
  it('has a hidden honeypot only with an action', () => {
    const input = /<input[^>]*name="pf_hp_field"[^>]*>/.exec(html('https://formspree.io/f/abc'))?.[0] ?? '';
    expect(input).toContain('tabindex="-1"');
    expect(input).toContain('autoComplete="off"');
    expect(html()).not.toContain(`name="${HONEYPOT}"`);
  });
  it('labels every input and has a live region', () => {
    const h = html('https://formspree.io/f/abc');
    expect(h).toContain('aria-live="polite"');
    expect(h.match(/<label/g)).toHaveLength(3);
  });
});
