import { describe, expect, it } from 'vitest';
import { demoConfig as base } from '@portfolioforge/demo-data';
import { defaultChrome, parseConfig, type PortfolioConfig } from '@portfolioforge/schema';
import { themes } from '@portfolioforge/themes';
import { applyPreset, PRESETS, setThemeOption, switchTheme } from './presets';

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

describe('theme picker', () => {
  const terminal = themes.terminal!;
  const classic = themes.classic!;

  it('keeps the content and gives the new theme a palette and font it has', () => {
    const c = { ...base, look: { ...base.look, palette: 'nord', fonts: 'serif', style: { card: 'shadow' as const } } };
    const out = switchTheme(c, terminal);
    expect(out.look).toMatchObject({ theme: 'terminal', palette: 'phosphor', fonts: 'default', mode: 'dark' });
    expect(out.look.style).toEqual({ card: 'shadow' });
    expect(out.sections).toBe(c.sections);
    expect(out.profile).toBe(c.profile);
    expect(out.assets).toBe(c.assets);
    expect(parseConfig(out).ok).toBe(true);
    const back = switchTheme(out, classic);
    expect(back.look).toMatchObject({ theme: 'classic', palette: 'default' });
    expect(back.sections).toBe(c.sections);
  });

  it("starts a theme on its reference options, keeping the person's own and other themes' options", () => {
    expect(switchTheme(base, themes.studio!).look.themeOptions).toEqual({ studio: { marquee: true, tiles: 'six' } });
    expect(switchTheme(base, themes.paper!).look.themeOptions).toEqual({ paper: { rule: 'heavy' } });
    const own = {
      ...base,
      look: { ...base.look, themeOptions: { studio: { marquee: false }, terminal: { cursor: 'bar' as const } } }
    };
    expect(switchTheme(own, themes.studio!).look.themeOptions).toEqual({
      studio: { marquee: false, tiles: 'six' },
      terminal: { cursor: 'bar' }
    });
    expect(switchTheme(base, themes.classic!).look.themeOptions).toBeUndefined();
  });

  it('keeps marquee off through a switch away and back', () => {
    const off = setThemeOption(switchTheme(base, themes.studio!), 'studio', 'marquee', false);
    expect(off.look.themeOptions).toEqual({ studio: { marquee: false, tiles: 'six' } });
    const back = switchTheme(switchTheme(off, themes.classic!), themes.studio!);
    expect(back.look.themeOptions?.studio?.marquee).toBe(false);
  });

  it("keeps the person's part picks and fills only the others with the new theme's defaults", () => {
    const paper = themes.paper!;
    const picked = switchTheme({ ...base, look: { ...base.look, style: { card: 'shadow', avatar: 'blob' } } }, paper);
    expect(picked.look.style).toMatchObject({ card: 'shadow', avatar: 'blob', avatarRing: 'none' });
    // A pick the new theme leaves out of the builder (Paper's hide: glass cards) does not follow the page.
    const glass = switchTheme({ ...base, look: { ...base.look, style: { card: 'glass' } } }, paper);
    expect(glass.look.style?.card).toBeUndefined();
    const fresh = switchTheme({ ...base, look: { ...base.look, style: {} } }, paper);
    expect(fresh.look.style).toEqual(paper.defaults.look.style);
    // Paper's own defaults are not the person's picks, so they stay behind on the way back.
    const back = switchTheme(
      { ...fresh, look: { ...fresh.look, style: { ...fresh.look.style, card: 'glass' } } },
      classic
    );
    expect(back.look.style).toEqual({ card: 'glass' });
    expect(parseConfig(back).ok).toBe(true);
  });

  it("takes the new theme's texture, or none, so scan lines or grain do not follow the page", () => {
    const toTerminal = switchTheme(base, terminal);
    expect(toTerminal.decor.texture).toEqual(terminal.defaults.decor!.texture);
    for (const id of ['classic', 'forge', 'studio'] as const) {
      expect(switchTheme(toTerminal, themes[id]!).decor.texture.variant, id).toBe('none');
      expect(switchTheme(switchTheme(base, themes.paper!), themes[id]!).decor.texture.variant, id).toBe('none');
    }
    expect(switchTheme(toTerminal, themes.paper!).decor.texture).toEqual(themes.paper!.defaults.decor!.texture);
  });

  it("takes the new theme's frame and mode, so Classic's rails and Terminal's dark do not follow the page", () => {
    const toPaper = switchTheme(
      { ...base, decor: { ...base.decor, frame: { ...base.decor.frame, variant: 'rails' } } },
      themes.paper!
    );
    expect(toPaper.decor.frame.variant).toBe('none');
    expect(switchTheme(toPaper, classic).decor.frame.variant).toBe('rails');
    const dark = switchTheme({ ...base, look: { ...base.look, mode: 'light' } }, terminal);
    expect(dark.look.mode).toBe('dark');
    expect(switchTheme(dark, classic).look.mode).toBe('system');
    expect(switchTheme({ ...dark, look: { ...dark.look, mode: 'light' } }, classic).look.mode).toBe('light');
    expect(switchTheme(dark, themes.paper!).look.mode).toBe('light');
    expect(switchTheme(dark, themes.paper!).chrome.footer).toBe('columns');
  });

  it("keeps a mode the person picked, over the old and the new theme's own", () => {
    // Untouched: Terminal's own dark is not the person's, so Classic's default (system) takes over.
    const dark = switchTheme(base, terminal);
    expect(dark.look.mode).toBe('dark');
    expect(switchTheme(dark, classic, undefined).look.mode).toBe('system');
    // Picked by hand on Terminal: dark stays on Classic, and over Paper's own light.
    expect(switchTheme(dark, classic, 'dark').look.mode).toBe('dark');
    expect(switchTheme(dark, themes.paper!, 'dark').look.mode).toBe('dark');
    // A light picked on Classic stays over Terminal's own dark.
    const light = { ...base, look: { ...base.look, mode: 'light' as const } };
    expect(switchTheme(light, terminal, 'light').look.mode).toBe('light');
    // A pick the page no longer has (undone) is not a pick.
    expect(switchTheme(dark, classic, 'light').look.mode).toBe('system');
  });

  it("drops the old theme's own rulers and nav place, and keeps the ones the person picked", () => {
    const picked = switchTheme(
      {
        ...base,
        decor: { ...base.decor, rulers: { ...base.decor.rulers, variant: 'both' } },
        chrome: { ...base.chrome, nav: 'floating' }
      },
      themes.paper!
    );
    expect(picked.decor.rulers.variant).toBe('both');
    expect(picked.chrome.nav).toBe('floating');
    const forge = switchTheme({ ...base, chrome: { ...base.chrome, nav: 'pill' } }, themes.forge!);
    expect(forge.chrome.nav).toBe(themes.forge!.defaults.chrome!.nav);
    expect(switchTheme(forge, classic).chrome.nav).toBe(defaultChrome.nav);
    const toTerminal = switchTheme(base, terminal);
    expect(switchTheme(toTerminal, classic).decor.rulers.variant).toBe('none');
    const grain = { ...base, decor: { ...base.decor, texture: { ...base.decor.texture, variant: 'grain' as const } } };
    expect(switchTheme(grain, themes.forge!).decor.texture.variant).toBe('grain');
  });

  it('keeps own colours on a theme that can draw them', () => {
    const own = { kind: 'custom' as const, base: '#2d6a4f', accent: '#e76f51' };
    const out = switchTheme({ ...base, look: { ...base.look, palette: own } }, terminal);
    expect(out.look.palette).toEqual(own);
  });

  it('takes the new theme off the list visitors can switch to', () => {
    const offer = (visitorThemes: PortfolioConfig['look']['visitorThemes']) =>
      switchTheme({ ...base, look: { ...base.look, visitorThemes } }, terminal);
    expect(offer(['terminal', 'forge']).look.visitorThemes).toEqual(['forge']);
    // An empty list is no list.
    expect(offer(['terminal']).look).not.toHaveProperty('visitorThemes');
    expect(parseConfig(offer(['terminal'])).ok).toBe(true);
  });

  it('every preset names its own theme', () => {
    for (const p of PRESETS) expect(themes[p.theme], p.id).toBeDefined();
  });
});

describe("a theme's own choices (look.themeOptions)", () => {
  it('sets one, keeps the others, and drops a default or an empty text with its empty block', () => {
    const one = setThemeOption(base, 'terminal', 'cursor', 'bar');
    expect(one.look.themeOptions).toEqual({ terminal: { cursor: 'bar' } });
    const two = setThemeOption(one, 'paper', 'dropCap', false);
    expect(two.look.themeOptions).toEqual({ terminal: { cursor: 'bar' }, paper: { dropCap: false } });
    expect(parseConfig(two).ok).toBe(true);
    expect(setThemeOption(two, 'paper', 'dropCap', true).look.themeOptions).toEqual({ terminal: { cursor: 'bar' } });
    const back = setThemeOption(setThemeOption(one, 'terminal', 'prompt', ''), 'terminal', 'cursor', 'block');
    expect(back.look).not.toHaveProperty('themeOptions');
  });

  it('a theme switch keeps every theme its choices', () => {
    const c = setThemeOption(base, 'forge', 'sparks', 'none');
    expect(switchTheme(c, themes.forge!).look.themeOptions).toEqual({ forge: { sparks: 'none' } });
  });
});
