import { describe, expect, it } from 'vitest';
import { PREPAINT_SCRIPT } from './tokens';

/** Runs the pre-paint script against a fake <html> and storage. */
function run(attrs: Record<string, string>, saved: Record<string, string>) {
  const el = {
    attrs: { ...attrs },
    classes: [] as string[],
    getAttribute(k: string) {
      return this.attrs[k] ?? null;
    },
    setAttribute(k: string, v: string) {
      this.attrs[k] = v;
    },
    classList: { add: (c: string) => el.classes.push(c) }
  };
  const storage = { getItem: (k: string) => saved[k] ?? null };
  new Function('document', 'localStorage', 'matchMedia', PREPAINT_SCRIPT)({ documentElement: el }, storage, () => ({
    matches: false
  }));
  return el;
}

describe('pre-paint script', () => {
  it("applies a visitor's saved palette and mode", () => {
    const el = run({ 'data-theme': 'classic', 'data-palette': 'default' }, { 'pf-palette': 'nord', 'pf-mode': 'dark' });
    expect(el.attrs['data-palette']).toBe('nord');
    expect(el.attrs['data-mode']).toBe('dark');
    expect(el.classes).toContain('dark');
  });

  it("never replaces the owner's own colours", () => {
    const el = run({ 'data-theme': 'classic', 'data-palette': 'custom' }, { 'pf-palette': 'nord' });
    expect(el.attrs['data-palette']).toBe('custom');
  });
});
