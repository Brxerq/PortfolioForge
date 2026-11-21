import { describe, expect, it } from 'vitest';
import { PREPAINT_SCRIPT } from './tokens';

/** Runs the pre-paint script against a fake <html> and storage. */
function run(attrs: Record<string, string>, saved: Record<string, string>, blocked = false, dark = false) {
  const el = {
    attrs: { ...attrs },
    classes: attrs.class ? [attrs.class] : ([] as string[]),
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
    classList: {
      toggle: (c: string, on: boolean) => {
        el.classes = el.classes.filter((x) => x !== c);
        if (on) el.classes.push(c);
      }
    }
  };
  const storage = {
    getItem: (k: string) => {
      if (blocked) throw new Error('SecurityError');
      return saved[k] ?? null;
    }
  };
  const timers: (() => void)[] = [];
  new Function('document', 'localStorage', 'matchMedia', 'setTimeout', PREPAINT_SCRIPT)(
    { documentElement: el },
    storage,
    () => ({ matches: dark }),
    (f: () => void) => timers.push(f)
  );
  return Object.assign(el, { timers });
}

describe('pre-paint script', () => {
  it('still sets the dark class when storage is blocked', () => {
    expect(run({ 'data-theme': 'classic', 'data-mode': 'dark' }, {}, true).classes).toContain('dark');
    expect(run({ 'data-theme': 'classic' }, {}, true, true).classes).toContain('dark');
    expect(run({ 'data-theme': 'classic' }, {}, true).classes).not.toContain('dark');
  });

  it("takes the server's dark class off for a visitor's saved light mode", () => {
    const el = run({ 'data-theme': 'classic', 'data-mode': 'dark', class: 'dark' }, { 'pf-mode': 'light' });
    expect(el.classes).not.toContain('dark');
  });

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

  it('marks the page pending only when the saved theme is not the one the server drew', () => {
    const el = run(page, { 'pf-theme': 'terminal' });
    expect(el.attrs).toHaveProperty('data-pf-pending');
    // Should the page's code never run, the page still shows.
    el.timers.forEach((f) => f());
    expect(el.attrs).not.toHaveProperty('data-pf-pending');
    expect(run(page, { 'pf-theme': 'classic' }).attrs).not.toHaveProperty('data-pf-pending');
    expect(run(page, {}).attrs).not.toHaveProperty('data-pf-pending');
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
