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
    removeAttribute(k: string) {
      delete this.attrs[k];
    },
    getAttributeNames() {
      return Object.keys(this.attrs);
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

  it("keeps each theme's pick apart", () => {
    const saved = { 'pf-palette': 'nord', 'pf-palette-terminal': 'amber' };
    expect(run({ 'data-theme': 'terminal', 'data-palette': 'phosphor' }, saved).attrs['data-palette']).toBe('amber');
    expect(
      run({ 'data-theme': 'terminal', 'data-palette': 'phosphor' }, { 'pf-palette': 'nord' }).attrs['data-palette']
    ).toBe('phosphor');
    expect(run({ 'data-theme': 'terminal' }, { 'pf-mode': 'dark' }).classes).toContain('dark');
  });

  const looks = JSON.stringify({
    classic: { 'data-theme': 'classic', 'data-palette': 'default', 'data-radius': 'soft' },
    terminal: { 'data-theme': 'terminal', 'data-palette': 'phosphor', 'data-radius': 'sharp', 'data-mode': 'dark' }
  });
  const page = {
    'data-theme': 'classic',
    'data-palette': 'default',
    'data-radius': 'soft',
    'data-visitor-looks': looks
  };

  it("puts on a visitor's saved theme, then that theme's saved palette and the saved mode", () => {
    const el = run(page, { 'pf-theme': 'terminal' });
    expect(el.attrs).toMatchObject({ 'data-theme': 'terminal', 'data-palette': 'phosphor', 'data-radius': 'sharp' });
    expect(el.attrs['data-mode']).toBe('dark');
    expect(el.classes).toContain('dark');
    const saved = { 'pf-theme': 'terminal', 'pf-palette': 'nord', 'pf-palette-terminal': 'amber', 'pf-mode': 'light' };
    const picked = run(page, saved);
    expect(picked.attrs).toMatchObject({ 'data-theme': 'terminal', 'data-palette': 'amber', 'data-mode': 'light' });
    expect(picked.classes).not.toContain('dark');
  });

  it("drops the page theme's own choices (data-opt-*) for the saved theme's", () => {
    const el = run({ ...page, 'data-opt-prompt': 'guest@portfolio' }, { 'pf-theme': 'terminal' });
    expect(el.attrs['data-theme']).toBe('terminal');
    expect(el.attrs).not.toHaveProperty('data-opt-prompt');
  });

  it('drops the mode of the page when the saved theme follows the system', () => {
    const el = run({ ...page, 'data-theme': 'terminal', 'data-mode': 'dark' }, { 'pf-theme': 'classic' });
    expect(el.attrs['data-theme']).toBe('classic');
    expect(el.attrs).not.toHaveProperty('data-mode');
    expect(el.classes).not.toContain('dark');
  });

  it('ignores a saved theme the page does not offer', () => {
    for (const saved of ['forge', '__proto__', 'constructor', 'toString']) {
      const el = run(page, { 'pf-theme': saved, 'pf-mode': 'dark' });
      expect(el.attrs['data-theme']).toBe('classic');
      // The rest of the script still ran.
      expect(el.classes).toContain('dark');
    }
    expect(run({ 'data-theme': 'classic' }, { 'pf-theme': 'terminal' }).attrs['data-theme']).toBe('classic');
  });
});
