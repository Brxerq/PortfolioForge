import { describe, expect, it } from 'vitest';
import { demoConfig as base } from '@portfolioforge/demo-data';
import { parseConfig, type PortfolioConfig } from '@portfolioforge/schema';
import { applyPreset, PRESETS } from './presets';

const preset = (id: string) => PRESETS.find((p) => p.id === id)!;

describe('ready-made looks', () => {
  it('Original resets every part a preset or a hand edit changed', () => {
    const edited: PortfolioConfig = {
      ...applyPreset(base, preset('blueprint')),
      look: { ...base.look, radius: 'pill', density: 'airy', motion: 'lively', style: { card: 'glass' } },
      decor: { ...base.decor, pointer: { ...base.decor.pointer, variant: 'trail' } }
    };
    const original = applyPreset(edited, preset('original'));
    expect(original.look).toMatchObject({
      palette: 'default',
      fonts: 'default',
      radius: 'soft',
      density: 'comfortable',
      motion: 'subtle',
      style: {}
    });
    expect(original.decor.grid.variant).toBe('none');
    expect(original.decor.pointer.variant).toBe('none');
    expect(original.chrome.separator).toBe('hatch');
  });

  it('keeps mode, width and content', () => {
    const c = { ...base, look: { ...base.look, mode: 'dark' as const, width: 'wide' as const } };
    const out = applyPreset(c, preset('soft'));
    expect(out.look.mode).toBe('dark');
    expect(out.look.width).toBe('wide');
    expect(out.sections).toBe(c.sections);
    expect(out.profile).toBe(c.profile);
  });

  it('every preset gives a valid config', () => {
    for (const p of PRESETS) expect(parseConfig(applyPreset(base, p)).ok, p.id).toBe(true);
  });
});
