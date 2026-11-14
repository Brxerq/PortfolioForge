import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { STYLE_OPTIONS } from '@portfolioforge/schema';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { modeSwitch } from './lens-switch';

// A Windows checkout may have CRLF line ends.
const css = readFileSync(fileURLToPath(new URL('./classic.css', import.meta.url)), 'utf8').replace(/\r\n/g, '\n');
const SHAPES = STYLE_OPTIONS.modeSwitch.slice(1);

/** The few parts of the DOM the switch touches, in plain objects (the tests run in Node). */
function fakePage({
  pick,
  calm = false,
  transitions = true
}: {
  pick: string | null;
  calm?: boolean;
  transitions?: boolean;
}) {
  // null: look.style.modeSwitch is unset, and the engine writes no data-mode-switch.
  const attrs = new Map<string, string>(pick ? [['data-mode-switch', pick]] : []);
  const seen: (string | undefined)[] = [];
  const root = {
    getAttribute: (n: string) => attrs.get(n) ?? null,
    hasAttribute: (n: string) => attrs.has(n),
    setAttribute: (n: string, v: string) => attrs.set(n, v),
    removeAttribute: (n: string) => attrs.delete(n),
    style: { setProperty: () => {}, removeProperty: () => {} },
    classList: { contains: () => false },
    animate: () => {},
    addEventListener: () => {},
    removeEventListener: () => {}
  };
  const startViewTransition = vi.fn((update: () => void) => {
    seen.push(attrs.get('data-lens'));
    update();
    return { ready: Promise.resolve(), finished: Promise.resolve(), skipTransition: () => {} };
  });
  vi.stubGlobal('document', {
    documentElement: root,
    body: { append: () => {} },
    createElement: () => ({ setAttribute: () => {}, style: {}, remove: () => {} }),
    elementFromPoint: () => null,
    ...(transitions ? { startViewTransition } : {})
  });
  vi.stubGlobal('window', { innerWidth: 800, innerHeight: 600, matchMedia: () => ({ matches: calm }) });
  vi.stubGlobal('location', { pathname: '/' });
  return { attrs, seen, startViewTransition };
}

afterEach(() => vi.unstubAllGlobals());

describe('light/dark switch effects (look.style.modeSwitch)', () => {
  it.each(SHAPES)('%s has a clip-path rule and keyframes', (shape) => {
    expect(css).toContain(`html[data-lens='shape'][data-mode-switch='${shape}']::view-transition-new(root)`);
    const frames = css.split(`@keyframes pf-reveal-${shape} {`)[1]?.split('\n}')[0] ?? '';
    expect(frames).toContain('clip-path:');
  });
  it('wipe comes in from the other side in right-to-left pages', () => {
    expect(css).toContain("[data-mode-switch='wipe'][dir='rtl']::view-transition-new(root)");
    expect(css).toContain('@keyframes pf-reveal-wipe-rtl {');
  });

  it.each(SHAPES)('%s runs a view transition drawn by the shape rules', async (shape) => {
    const page = fakePage({ pick: shape });
    const apply = vi.fn();
    await modeSwitch(apply, { x: 10, y: 10 }, 'instant');
    expect(apply).toHaveBeenCalledOnce();
    expect(page.seen).toEqual(['shape']);
    expect(page.attrs.has('data-lens')).toBe(false);
  });
  it('unset in Classic is the glass circle (lens)', async () => {
    const page = fakePage({ pick: null });
    await modeSwitch(vi.fn());
    expect(page.seen).toEqual(['lens']);
  });
  it('unset in Terminal and Forge switches at once', async () => {
    const page = fakePage({ pick: null });
    const apply = vi.fn();
    await modeSwitch(apply, undefined, 'instant');
    expect(apply).toHaveBeenCalledOnce();
    expect(page.startViewTransition).not.toHaveBeenCalled();
  });
  it('an explicit lens is the lens in Terminal and Forge too', async () => {
    const page = fakePage({ pick: 'lens' });
    await modeSwitch(vi.fn(), undefined, 'instant');
    expect(page.seen).toEqual(['lens']);
  });
  it.each(STYLE_OPTIONS.modeSwitch)('%s is instant with reduced motion', async (pick) => {
    const page = fakePage({ pick, calm: true });
    const apply = vi.fn();
    await modeSwitch(apply);
    expect(apply).toHaveBeenCalledOnce();
    expect(page.startViewTransition).not.toHaveBeenCalled();
  });
  it.each(STYLE_OPTIONS.modeSwitch)('%s is instant without view transitions', async (pick) => {
    fakePage({ pick, transitions: false });
    const apply = vi.fn();
    await modeSwitch(apply);
    expect(apply).toHaveBeenCalledOnce();
  });
  it('a second press during a transition switches at once', async () => {
    const page = fakePage({ pick: 'circle' });
    page.attrs.set('data-lens', 'shape');
    const apply = vi.fn();
    await modeSwitch(apply);
    expect(apply).toHaveBeenCalledOnce();
    expect(page.startViewTransition).not.toHaveBeenCalled();
  });
});
