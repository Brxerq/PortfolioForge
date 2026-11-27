import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import FlipMotion from './flip-motion';
import { FlipSentences, startTurns } from './flip-sentences';

/** The page parts the turns read, in plain objects (the tests run in Node). */
function page({ reduce = false, motion }: { reduce?: boolean; motion?: string }) {
  vi.useFakeTimers();
  const win = new EventTarget();
  vi.stubGlobal('window', Object.assign(win, { setInterval, clearInterval }));
  const media = { reduce };
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: media.reduce && q.includes('reduce') }));
  const dataset: DOMStringMap = motion ? { motion } : {};
  vi.stubGlobal('document', { documentElement: { dataset } });
  return { win, media, dataset };
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('FlipSentences turns', () => {
  it('plays one round of N turns, rests on the first line and stops', () => {
    page({});
    const show = vi.fn();
    startTurns(3, show);
    vi.advanceTimersByTime(30_000);
    expect(show.mock.calls).toEqual([[1], [2], [0]]);
    expect(vi.getTimerCount()).toBe(0);
  });

  for (const type of ['keydown', 'pointerdown', 'wheel', 'touchstart']) {
    it(`stops at once on ${type}`, () => {
      const { win } = page({});
      const show = vi.fn();
      startTurns(3, show);
      vi.advanceTimersByTime(3000);
      win.dispatchEvent(new Event(type));
      expect(show.mock.calls).toEqual([[1], [0]]);
      expect(vi.getTimerCount()).toBe(0);
    });
  }

  it('stops and shows the first line when motion goes off during the round', () => {
    const { dataset, media } = page({});
    const show = vi.fn();
    startTurns(5, show);
    vi.advanceTimersByTime(3000);
    dataset.motion = 'none';
    vi.advanceTimersByTime(3000);
    expect(show.mock.calls).toEqual([[1], [0]]);
    expect(vi.getTimerCount()).toBe(0);

    media.reduce = true;
    delete dataset.motion;
    expect(startTurns(5, show)).toBeUndefined();
  });

  for (const [name, opts] of [
    ['reduced motion', { reduce: true }],
    ['look.motion none', { motion: 'none' }]
  ] as const) {
    it(`sets no interval and keeps the first line with ${name}`, () => {
      page(opts);
      const show = vi.fn();
      expect(startTurns(3, show)).toBeUndefined();
      expect(vi.getTimerCount()).toBe(0);
      vi.advanceTimersByTime(30_000);
      expect(show).not.toHaveBeenCalled();
    });
  }

  it('the stop removes the timer and the listeners', () => {
    const { win } = page({});
    const show = vi.fn();
    startTurns(3, show)?.();
    expect(vi.getTimerCount()).toBe(0);
    win.dispatchEvent(new Event('keydown'));
    expect(show).not.toHaveBeenCalled();
  });

  it('gives screen readers the first line only, and hides the turning line from them', () => {
    const html = renderToString(createElement(FlipSentences, { children: ['First line', 'Second line'] }));
    expect(html).toContain('<span class="sr-only">First line</span>');
    expect(html).toMatch(/<p[^>]*aria-hidden="true"[^>]*>First line<\/p>/);
    expect(renderToString(createElement(FlipMotion, { line: 'Second line', index: 1 }))).toMatch(
      /<p[^>]*aria-hidden="true"[^>]*>Second line<\/p>/
    );
  });

  it('starts over, on the first line, when the lines change (a builder edit)', () => {
    // The key remounts the turning part, so its round and its place reset.
    const el = FlipSentences({ children: ['First line', 'Second line'] });
    expect(el.key).toBe('First line\nSecond line');
  });

  it('draws the first line before any turn', () => {
    const html = renderToString(createElement(FlipSentences, { children: ['First line', 'Second line'] }));
    expect(html).toContain('First line');
    expect(html).not.toContain('Second line');
  });
});
