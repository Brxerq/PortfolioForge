import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FlipSentences, startTurns } from './flip-sentences';

/** The page parts the turns read, in plain objects (the tests run in Node). */
function page({ reduce = false, motion }: { reduce?: boolean; motion?: string }) {
  vi.useFakeTimers();
  vi.stubGlobal('window', globalThis);
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: reduce && q.includes('reduce') }));
  vi.stubGlobal('document', { documentElement: { dataset: motion ? { motion } : {} } });
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('FlipSentences turns', () => {
  it('turns every 3 s with motion on', () => {
    page({});
    const onTurn = vi.fn();
    const stop = startTurns(onTurn);
    vi.advanceTimersByTime(9000);
    expect(onTurn).toHaveBeenCalledTimes(3);
    stop?.();
    expect(vi.getTimerCount()).toBe(0);
  });

  for (const [name, opts] of [
    ['reduced motion', { reduce: true }],
    ['look.motion none', { motion: 'none' }]
  ] as const) {
    it(`sets no interval and keeps the first line with ${name}`, () => {
      page(opts);
      const onTurn = vi.fn();
      expect(startTurns(onTurn)).toBeUndefined();
      expect(vi.getTimerCount()).toBe(0);
      vi.advanceTimersByTime(30_000);
      expect(onTurn).not.toHaveBeenCalled();
    });
  }

  it('draws the first line before any turn', () => {
    const html = renderToString(createElement(FlipSentences, { children: ['First line', 'Second line'] }));
    expect(html).toContain('First line');
    expect(html).not.toContain('Second line');
  });
});
