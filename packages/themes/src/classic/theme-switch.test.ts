import { afterEach, describe, expect, it, vi } from 'vitest';
import { applyTheme } from './theme-switch';

const LOOKS = {
  classic: { 'data-theme': 'classic', 'data-palette': 'custom', 'data-radius': 'soft' },
  terminal: {
    'data-theme': 'terminal',
    'data-palette': 'phosphor',
    'data-radius': 'sharp',
    'data-mode': 'dark',
    'data-opt-prompt': 'guest@portfolio',
    'data-opt-cursor': 'block'
  }
};

/** A fake <html> and storage, as the switch finds them on the page's own theme (Classic, following the system). */
function page(saved: Record<string, string> = {}, storageWorks = true) {
  const attrs: Record<string, string> = { ...LOOKS.classic, 'data-visitor-looks': JSON.stringify(LOOKS) };
  const classes = new Set<string>();
  vi.stubGlobal('document', {
    documentElement: {
      getAttribute: (k: string) => attrs[k] ?? null,
      setAttribute: (k: string, v: string) => void (attrs[k] = v),
      removeAttribute: (k: string) => void delete attrs[k],
      getAttributeNames: () => Object.keys(attrs),
      classList: { toggle: (c: string, on: boolean) => (on ? classes.add(c) : classes.delete(c)) }
    }
  });
  vi.stubGlobal('window', { matchMedia: () => ({ matches: false }) });
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => saved[k] ?? null,
    setItem: (k: string, v: string) => {
      if (!storageWorks) throw new Error('blocked');
      saved[k] = v;
    }
  });
  return { attrs, classes, saved };
}

describe('applyTheme', () => {
  afterEach(() => vi.unstubAllGlobals());

  it("puts the theme's attributes on <html>, saves the pick and keeps the dark class in step", () => {
    const { attrs, classes, saved } = page();
    applyTheme('terminal');
    expect(attrs).toMatchObject(LOOKS.terminal);
    expect(classes.has('dark')).toBe(true);
    expect(saved['pf-theme']).toBe('terminal');
    // Back to a theme that follows the system: no data-mode is left behind.
    applyTheme('classic');
    expect(attrs).toMatchObject(LOOKS.classic);
    expect(attrs).not.toHaveProperty('data-mode');
    // Nor the last theme's own choices.
    expect(Object.keys(attrs).filter((k) => k.startsWith('data-opt-'))).toEqual([]);
    expect(classes.has('dark')).toBe(false);
  });

  it("lets the visitor's saved mode and that theme's saved palette win, but never over own colours", () => {
    const { attrs } = page({ 'pf-mode': 'light', 'pf-palette-terminal': 'amber', 'pf-palette': 'nord' });
    applyTheme('terminal');
    expect(attrs).toMatchObject({ 'data-mode': 'light', 'data-palette': 'amber' });
    applyTheme('classic');
    expect(attrs['data-palette']).toBe('custom');
  });

  it('does nothing for a theme the page does not offer', () => {
    const { attrs, saved } = page();
    for (const id of ['forge', '__proto__', 'constructor']) applyTheme(id);
    expect(attrs['data-theme']).toBe('classic');
    expect(saved).toEqual({});
  });

  it('still switches when storage is blocked', () => {
    const { attrs } = page({}, false);
    applyTheme('terminal');
    expect(attrs['data-theme']).toBe('terminal');
  });
});
