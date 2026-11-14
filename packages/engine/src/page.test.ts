import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import { partColorCss, themes, type Palette } from '@portfolioforge/themes';
import { buildTokenCss, htmlAttributes, Page, renderIssues, visitorConfig } from './index';

const paths = (c: PortfolioConfig) => renderIssues(c, registry).map((i) => i.path);

describe('look.visitorThemes', () => {
  const offer = (...ids: NonNullable<PortfolioConfig['look']['visitorThemes']>) => {
    const c = structuredClone(demoConfig);
    c.look.visitorThemes = ids;
    return c;
  };

  it("reports a theme that is not built, the page's own theme and a theme listed twice", () => {
    const issues = renderIssues(offer('paper', 'classic', 'forge', 'forge'), registry);
    expect(issues.map((i) => i.path)).toEqual([
      'look.visitorThemes[0]',
      'look.visitorThemes[1]',
      'look.visitorThemes[3]'
    ]);
    expect(issues[0]?.message).toContain('Use one of: classic, terminal, forge');
    expect(paths(offer('terminal', 'forge'))).toEqual([]);
  });

  it('changes nothing on <html> or in the token CSS for a page without the list', () => {
    expect(buildTokenCss(offer())).toBe(buildTokenCss(demoConfig));
    expect(htmlAttributes(offer())).toEqual(htmlAttributes(demoConfig));
    expect(htmlAttributes(demoConfig)).not.toHaveProperty('data-visitor-looks');
  });

  it("writes each offered theme's tokens under its data-theme, after the page's own, and its palettes' rules", () => {
    const css = buildTokenCss(offer('terminal', 'forge'));
    const own = buildTokenCss(demoConfig);
    expect(css.startsWith(own)).toBe(true);
    const [first] = themes.terminal!.palettes;
    // Terminal's defaults: sharp corners and its first palette, light and dark.
    expect(css).toContain(`:root[data-theme='terminal']{--radius-sm:0;`);
    expect(css).toContain(`--bg:${first.light.bg};`);
    expect(css).toContain(`:root[data-theme='terminal'][data-mode='dark']{--bg:${first.dark.bg};`);
    expect(css).toContain(`:root[data-theme='forge']:not([data-mode]){`);
    for (const p of [...themes.terminal!.palettes, ...themes.forge!.palettes])
      expect(css).toContain(`html[data-palette='${p.id}']{`);
    expect(own).not.toContain("html[data-palette='phosphor']");
  });

  it("gives <html> the attributes of every theme a visitor can pick, the page's own first", () => {
    const c = offer('terminal');
    c.look.palette = { kind: 'custom', base: '#112233', accent: '#ff8800' };
    c.look.style = { card: 'glass' };
    const { lang, dir, 'data-visitor-looks': map, ...own } = htmlAttributes(c) as Record<string, string>;
    expect([lang, dir]).toEqual(['en', 'ltr']);
    const looks = JSON.parse(map!) as Record<string, Record<string, string>>;
    expect(Object.keys(looks)).toEqual(['classic', 'terminal']);
    expect(looks.classic).toEqual(own);
    // Own colours stay on the page's own theme; the other theme shows its defaults and keeps the part choices.
    expect(own['data-palette']).toBe('custom');
    expect(looks.terminal).toMatchObject({
      'data-theme': 'terminal',
      'data-palette': 'phosphor',
      'data-fonts': 'default',
      'data-radius': 'sharp',
      'data-mode': 'dark',
      'data-card': 'glass'
    });
  });

  it('keeps own part colours readable on the palettes of every offered theme', () => {
    const c = offer('terminal', 'forge');
    c.look.colors = { button: '#808080' };
    const all = [themes.classic!, themes.terminal!, themes.forge!].flatMap((t) => t.palettes);
    expect(buildTokenCss(c)).toContain(partColorCss({ button: '#808080' }, all as [Palette, ...Palette[]]));
  });

  const html = (config: PortfolioConfig) => renderToStaticMarkup(createElement(Page, { config, registry }));

  it('draws the switch only when the list has a theme, named for the next theme', () => {
    expect(html(demoConfig)).not.toContain('switch to this theme');
    const page = html(offer('terminal', 'forge'));
    expect(page.match(/aria-label="Terminal: switch to this theme"/g)).toHaveLength(1);
    // The server draws the page's own shell, and the sections once.
    expect(page).not.toContain('data-terminal');
    expect(page.match(/<h1/g)).toHaveLength(1);
  });

  // A shell without the switch would leave a visitor who switched to it with no way back.
  it.each(Object.values(themes))("$id: the theme's shell has the switch", (theme) => {
    const c = visitorConfig(demoConfig, theme);
    c.look.visitorThemes = Object.values(themes)
      .map((t) => t.id)
      .filter((id) => id !== theme.id);
    expect(renderIssues(c, registry)).toEqual([]);
    expect(html(c).match(/: switch to this theme"/g)).toHaveLength(1);
  });
});

describe('renderIssues', () => {
  it('passes the demo config', () => {
    expect(renderIssues(demoConfig, registry)).toEqual([]);
  });

  it('reports what would otherwise fall back silently', () => {
    const c = structuredClone(demoConfig);
    c.look.theme = 'studio';
    c.profile.avatar = { asset: 'builtin:nope' };
    c.sections[0]!.variant = 'nope';
    expect(paths(c)).toEqual(['look.theme', 'profile.avatar.asset', 'sections[0].variant']);
  });

  it('names the section content path and its allowed keys for an unknown key', () => {
    const c = structuredClone(demoConfig);
    (c.sections[0]!.content as Record<string, unknown>).colour = 'red';
    const [issue] = renderIssues(c, registry);
    expect(issue?.path).toBe('sections[0].content');
    expect(issue?.message).toMatch(/^Unknown key "colour"\. Allowed: \w+/);
  });

  it('reports unknown palettes and font pairs', () => {
    const c = structuredClone(demoConfig);
    c.look.palette = 'nope';
    c.look.fonts = 'comic';
    expect(paths(c)).toEqual(['look.palette', 'look.fonts']);
  });

  it('accepts own colours when the theme can make them', () => {
    const c = structuredClone(demoConfig);
    c.look.palette = { kind: 'custom', base: '#112233', accent: '#ff8800' };
    expect(paths(c)).toEqual([]);
  });

  it('reports a missing picture inside a section', () => {
    const c = structuredClone(demoConfig);
    const i = c.sections.findIndex((s) => s.kind === 'projects');
    const content = c.sections[i]!.content as { items: { cover?: { asset: string }; gallery?: { asset: string }[] }[] };
    content.items[0]!.cover = { asset: 'builtin:nope' };
    content.items[0]!.gallery = [{ asset: 'not-uploaded' }];
    expect(paths(c)).toEqual([
      `sections[${i}].content.items[0].cover.asset`,
      `sections[${i}].content.items[0].gallery[0].asset`
    ]);
  });

  it('reports bad section content with its full path', () => {
    const c = structuredClone(demoConfig);
    c.sections[0]!.content = { showAvatar: true, showAvailability: true, ctas: [{ label: 'x', href: 'javascript:x' }] };
    expect(paths(c)).toEqual(['sections[0].content.ctas[0].href']);
    c.sections[0]!.variant = 'nope';
    expect(paths(c)).toEqual(['sections[0].variant', 'sections[0].content.ctas[0].href']);
  });
});

describe('buildTokenCss', () => {
  it('sets --canvas-color only when the person picked one', async () => {
    const { buildTokenCss } = await import('./tokens');
    const c = structuredClone(demoConfig);
    expect(buildTokenCss(c)).not.toContain('--canvas-color');
    c.look.colors = { canvas: '#ff0000' };
    expect(buildTokenCss(c)).toContain('--canvas-color:#ff0000');
  });

  it('re-colours only the parts the person picked a colour for', async () => {
    const { buildTokenCss } = await import('./tokens');
    const c = structuredClone(demoConfig);
    expect(buildTokenCss(c)).not.toContain('.pf-btn{');
    c.look.colors = { button: '#ff0000' };
    expect(buildTokenCss(c)).toContain('[data-classic] .pf-btn{--colors-accent-50:');
    expect(buildTokenCss(c)).not.toContain("[data-slot='tag']{");
  });
});

describe('htmlAttributes', () => {
  it('sets every style part as a kebab-case attribute, defaulting to the first option', async () => {
    const { htmlAttributes } = await import('./tokens');
    const c = structuredClone(demoConfig);
    c.look.style = { avatarRing: 'dashed' };
    const attrs = htmlAttributes(c) as Record<string, string>;
    expect(attrs['data-avatar-ring']).toBe('dashed');
    expect(attrs['data-avatar']).toBe('circle');
    expect(attrs['data-button-hover']).toBe('sheen');
  });

  it("sets the page theme's own choices (look.themeOptions) as data-opt-*, defaults filled in", () => {
    const c = visitorConfig(demoConfig, themes.forge!);
    c.look.themeOptions = { forge: { sparks: 'many' }, terminal: { cursor: 'bar' } };
    const attrs = htmlAttributes(c) as Record<string, string>;
    expect(attrs).toMatchObject({
      'data-opt-sparks': 'many',
      'data-opt-spotlight': 'soft',
      'data-opt-nameplate': 'pixel'
    });
    // Another theme's keys stay off <html> until a visitor switches to it.
    expect(attrs).not.toHaveProperty('data-opt-cursor');
    const looks = JSON.parse(
      htmlAttributes({ ...c, look: { ...c.look, visitorThemes: ['terminal'] } })['data-visitor-looks']!
    ) as Record<string, Record<string, string>>;
    expect(looks.terminal).toMatchObject({ 'data-opt-cursor': 'bar', 'data-opt-prompt': 'guest@portfolio' });
    // Classic has no own choices, so its <html> is unchanged.
    expect(Object.keys(htmlAttributes(demoConfig)).some((k) => k.startsWith('data-opt-'))).toBe(false);
  });
});

describe('look.style.modeSwitch on <html>', () => {
  const withSwitch = (theme: PortfolioConfig['look']['theme'], modeSwitch?: 'lens' | 'circle') => {
    const c = structuredClone(demoConfig);
    c.look.theme = theme;
    c.look.style = { ...c.look.style, modeSwitch };
    if (!modeSwitch) delete c.look.style.modeSwitch;
    return htmlAttributes(c) as Record<string, string>;
  };
  // Unset leaves each theme its own switch (Classic: lens, Terminal and Forge: instant).
  it.each(['classic', 'terminal', 'forge'] as const)('%s: unset writes no data-mode-switch', (theme) => {
    expect(withSwitch(theme)).not.toHaveProperty('data-mode-switch');
    // Every other part is still always set.
    expect(withSwitch(theme)).toHaveProperty('data-card');
  });
  it.each(['lens', 'circle'] as const)('terminal: an explicit %s is written', (modeSwitch) => {
    expect(withSwitch('terminal', modeSwitch)['data-mode-switch']).toBe(modeSwitch);
  });
});
