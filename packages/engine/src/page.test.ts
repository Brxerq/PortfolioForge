import { readFileSync } from 'node:fs';
import { createElement, Fragment, type ReactElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { defaultChrome, type PortfolioConfig } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import { partColorCss, SHELL_EN, themes, type Palette } from '@portfolioforge/themes';
import { buildTokenCss, htmlAttributes, layoutsFor, Page, renderIssues, resolveLayout, visitorConfig } from './index';

const paths = (c: PortfolioConfig) => renderIssues(c, registry).map((i) => i.path);

describe('look.visitorThemes', () => {
  const offer = (...ids: NonNullable<PortfolioConfig['look']['visitorThemes']>) => {
    const c = structuredClone(demoConfig);
    c.look.visitorThemes = ids;
    return c;
  };

  it("reports a theme that is not built, the page's own theme and a theme listed twice", () => {
    const issues = renderIssues(offer('neon' as never, 'classic', 'forge', 'forge'), registry);
    expect(issues.map((i) => i.path)).toEqual([
      'look.visitorThemes[0]',
      'look.visitorThemes[1]',
      'look.visitorThemes[3]'
    ]);
    expect(issues[0]?.message).toContain('Use one of: classic, terminal, forge, paper, studio');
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

  it("switches the contract colours with the visitor's palette, in every theme the visitor can pick", () => {
    const css = buildTokenCss(offer('terminal'));
    for (const t of [themes.classic!, themes.terminal!])
      for (const p of t.palettes) {
        const at = `:root[data-theme='${t.id}'][data-palette='${p.id}']`;
        expect(css).toContain(`${at}{--bg:${p.light.bg};`);
        expect(css).toContain(`${at}[data-mode='dark']{--bg:${p.dark.bg};`);
        expect(css).toContain(`${at}:not([data-mode]){--bg:${p.dark.bg};`);
      }
    // The page waits for the shell only while a visitor may switch theme.
    expect(css).toContain('html[data-pf-pending] body{visibility:hidden}');
    expect(buildTokenCss(demoConfig)).not.toContain('data-pf-pending');
    // Own colours have one palette: nothing to switch.
    const own = offer();
    own.look.palette = { kind: 'custom', base: '#112233', accent: '#ff8800' };
    expect(buildTokenCss(own)).not.toContain(':root[data-theme=');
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
    // Studio draws it twice: in the bar, and in the phone sheet, where the bar has no room for it.
    expect(html(c).match(/: switch to this theme"/g)).toHaveLength(theme.id === 'studio' ? 2 : 1);
  });
});

describe('renderIssues', () => {
  it('checks the palette of readme.look against its own theme', () => {
    const c: PortfolioConfig = {
      ...demoConfig,
      readme: {
        blocks: [],
        look: { theme: 'paper', palette: themes.classic!.palettes[0].id, mode: 'light', radius: 'soft', motion: 'none' }
      }
    };
    expect(paths(c)).toEqual(['readme.look.palette']);
    c.readme!.look!.palette = themes.paper!.palettes[0].id;
    expect(paths(c)).toEqual([]);
  });

  it('passes the demo config', () => {
    expect(renderIssues(demoConfig, registry)).toEqual([]);
  });

  it('reports what would otherwise fall back silently', () => {
    const c = structuredClone(demoConfig);
    c.look.theme = 'neon' as never;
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
  it('puts the dark class on <html> for mode dark, so the page is right without JS', () => {
    const c = structuredClone(demoConfig);
    c.look.mode = 'dark';
    expect(htmlAttributes(c)).toMatchObject({ className: 'dark', 'data-mode': 'dark' });
    for (const mode of ['light', 'system'] as const)
      expect(htmlAttributes({ ...c, look: { ...c.look, mode } })).not.toHaveProperty('className');
  });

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

describe('theme layouts (resolveLayout)', () => {
  const mark = (text: string) => () => createElement('p', null, text);
  const about = registry.about!;
  const hero = registry.hero!;
  // A registry where Terminal draws about its own way, and hero only as `split`.
  const fake: typeof registry = {
    ...registry,
    about: { ...about, themed: { terminal: { classic: { label: 'Log', Component: mark('terminal-about') } } } },
    hero: { ...hero, themed: { terminal: { split: { label: 'Split', Component: mark('terminal-hero') } } } }
  };
  const page = (theme: 'classic' | 'terminal', kinds: string[], visitorThemes?: ['classic' | 'terminal']) => {
    const base = theme === 'classic' ? structuredClone(demoConfig) : visitorConfig(demoConfig, themes[theme]!);
    return {
      ...base,
      look: { ...base.look, ...(visitorThemes && { visitorThemes }) },
      sections: base.sections.filter((s) => kinds.includes(s.kind))
    };
  };
  const draw = (c: PortfolioConfig) => renderToStaticMarkup(createElement(Page, { config: c, registry: fake }));

  it('Classic draws the kinds own variants, as before', () => {
    expect(resolveLayout(fake.about!, 'classic', 'classic')).toBe(about.variants.classic);
    expect(draw(page('classic', ['about']))).toBe(
      renderToStaticMarkup(createElement(Page, { config: page('classic', ['about']), registry }))
    );
  });

  it("a theme's own layout wins for its variant", () => {
    expect(draw(page('terminal', ['about']))).toContain('terminal-about');
  });

  it("a variant the theme does not offer draws the theme's first layout for the kind", () => {
    const c = page('terminal', ['hero']);
    expect(c.sections[0]!.variant).not.toBe('split');
    expect(draw(c)).toContain('terminal-hero');
    expect(Object.keys(layoutsFor(fake.hero!, 'terminal'))).toEqual(['split']);
  });

  it("a kind the theme does not map draws the kind's own variant", () => {
    // Not the real theme maps, which grow: a kind with none of its own.
    const plain = { ...registry.skills!, themed: { forge: {} } };
    expect(resolveLayout(plain, 'terminal', 'classic')).toBe(registry.skills!.variants.classic);
    expect(layoutsFor(plain, 'terminal')).toBe(registry.skills!.variants);
    expect(layoutsFor(plain, 'forge')).toBe(registry.skills!.variants);
  });

  // The page's own tree is drawn on the server; each offered theme's tree goes to the shell, which mounts one.
  const shellOf = (c: PortfolioConfig) => {
    const top = Page({ config: c, registry: fake }) as ReactElement<{ children: ReactElement }>;
    const body = top.props.children;
    return (body.type as (p: unknown) => ReactElement<{ bodies?: Record<string, ReactNode> }>)(body.props);
  };

  it('draws a tree per offered theme only when look.visitorThemes is set', () => {
    expect(shellOf(page('classic', ['about'])).props.bodies).toBeUndefined();
    const offered = page('classic', ['about'], ['terminal']);
    const { bodies } = shellOf(offered).props;
    expect(Object.keys(bodies!)).toEqual(['terminal']);
    expect(renderToStaticMarkup(createElement(Fragment, null, bodies!.terminal))).toContain('terminal-about');
    // The server markup holds the page's own tree only, once.
    const html = draw(offered);
    expect(html).not.toContain('terminal-about');
    expect(html.match(/id="about-title"/g)).toHaveLength(1);
  });
});

describe('what a shell and a layout can read', () => {
  const shellProps = (c: PortfolioConfig) => {
    const top = Page({ config: c, registry }) as ReactElement<{ children: ReactElement }>;
    const body = top.props.children;
    return (body.type as (p: unknown) => ReactElement<Record<string, unknown>>)(body.props).props;
  };

  it('gives the shell the language, location, time zone, logo flag, decor and chrome', () => {
    const c = visitorConfig(demoConfig, themes.terminal!);
    c.profile = { ...c.profile, location: 'Lahore', timeZone: 'Asia/Karachi' };
    const props = shellProps(c);
    expect(props).toMatchObject({
      language: c.site.language,
      location: 'Lahore',
      timeZone: 'Asia/Karachi',
      logo: false,
      decor: c.decor,
      chrome: c.chrome,
      words: {}
    });
  });

  it('gives each visitor theme its own decor, chrome and words', () => {
    const c = structuredClone(demoConfig);
    c.look.visitorThemes = ['terminal'];
    const looks = shellProps(c).looks as { id: string; chrome: unknown; decor: unknown }[];
    const t = visitorConfig(c, themes.terminal!);
    expect(looks[1]).toMatchObject({ id: 'terminal', chrome: t.chrome, decor: t.decor, words: {} });
  });

  it('gives a visitor theme its own texture and frame, or none', () => {
    const c = structuredClone(demoConfig);
    c.decor.frame.variant = 'rails';
    c.decor.texture.variant = 'grain';
    expect(visitorConfig(c, themes.paper!).decor).toMatchObject({
      frame: { variant: 'none' },
      texture: { variant: 'grain' }
    });
    expect(visitorConfig(c, themes.forge!).decor).toMatchObject({
      frame: { variant: 'none' },
      texture: { variant: 'none' }
    });
    expect(visitorConfig(c, themes.terminal!).decor.texture.variant).toBe('scanlines');
    expect(visitorConfig(visitorConfig(c, themes.paper!), themes.classic!).decor.frame.variant).toBe('rails');
  });

  it('gives a visitor theme its own rulers and nav place, or none and the default', () => {
    const c = structuredClone(demoConfig);
    c.decor.rulers.variant = 'both';
    c.chrome.nav = 'floating';
    const paper = visitorConfig(c, themes.paper!);
    expect(paper.decor.rulers.variant).toBe('none');
    expect(paper.chrome.nav).toBe(defaultChrome.nav);
    expect(visitorConfig(c, themes.forge!).chrome.nav).toBe(themes.forge!.defaults.chrome!.nav);
  });

  it("lets a layout read the other sections' content", () => {
    const skills = registry.skills!;
    const fake: typeof registry = {
      ...registry,
      skills: {
        ...skills,
        variants: {
          classic: {
            label: 'Count',
            Component: ({ ctx }) => createElement('p', null, `kinds:${ctx.sections.map((s) => s.kind).join(',')}`)
          }
        }
      }
    };
    const c = structuredClone(demoConfig);
    c.sections = c.sections.filter((s) => ['experience', 'projects', 'skills'].includes(s.kind));
    const html = renderToStaticMarkup(createElement(Page, { config: c, registry: fake }));
    expect(html).toContain(
      `kinds:${c.sections
        .filter((s) => s.enabled)
        .map((s) => s.kind)
        .join(',')}`
    );
  });
});

describe('page.css', () => {
  it('shows a block waiting below the fold at once with look.motion none (no animation plays it in)', () => {
    const css = readFileSync(new URL('./page.css', import.meta.url), 'utf8');
    // Two attribute selectors and the root beat a theme's own `[data-classic] [data-wait] { opacity: 0 }`.
    expect(css).toMatch(/html\[data-motion='none'\] \[data-wait\] \{\s*opacity: 1;\s*\}/);
  });
});

describe('a page in another language', () => {
  // The shell's own words come from site.language in every theme, not fixed English.
  for (const [id, theme] of Object.entries(themes))
    it(`${id}: an Arabic page has no English shell words`, () => {
      const c = structuredClone(demoConfig);
      c.site.language = 'ar';
      c.look = { ...c.look, ...theme!.defaults.look, theme: theme!.id };
      c.look.palette = theme!.palettes[0].id;
      c.look.fonts = theme!.fonts[0].id;
      for (const s of c.sections) s.enabled = true;
      const html = renderToStaticMarkup(createElement(Page, { config: c, registry }));
      for (const word of [SHELL_EN.showMore, SHELL_EN.skipToContent, SHELL_EN.search, 'Contents', 'Back to top'])
        expect(html, word).not.toContain(word);
    });
});

describe('category filter', () => {
  const withCategories = (categories: (string | undefined)[]) => {
    const c = structuredClone(demoConfig) as PortfolioConfig;
    const projects = c.sections.find((s) => s.kind === 'projects')!;
    const items = (projects.content as { items: { category?: string }[] }).items;
    items.forEach((item, i) => {
      if (categories[i]) item.category = categories[i];
    });
    return renderToStaticMarkup(createElement(Page, { config: c, registry }));
  };

  it('draws a button for All and each category when 2 or more differ, every item still on the page', () => {
    const html = withCategories(['Branding', 'UI', 'Branding']);
    expect(html).toContain(`aria-label="${SHELL_EN.filterBy}"`);
    expect(html).toMatch(/aria-pressed="true"[^>]*>All</);
    expect(html).toMatch(/aria-pressed="false"[^>]*>Branding</);
    expect(html).toMatch(/aria-pressed="false"[^>]*>UI</);
    expect(html.match(/>Branding<\/button>/g)).toHaveLength(1);
  });

  it('draws no filter for one category or none', () => {
    expect(withCategories(['Branding', 'Branding'])).not.toContain(SHELL_EN.filterBy);
    expect(withCategories([])).not.toContain(SHELL_EN.filterBy);
  });
});

describe('section pages', () => {
  const post = (slug: string, date: string, more = {}) => ({
    title: slug,
    slug,
    date,
    tags: [],
    body: ['Text.'],
    ...more
  });
  const withPages = () => {
    const c = structuredClone(demoConfig) as PortfolioConfig;
    const items = Array.from({ length: 8 }, (_, i) => ({
      image: { asset: 'builtin:pixel-scene-alpine-lake' },
      caption: `Picture ${i + 1}`
    }));
    c.sections = c.sections.filter((s) => s.kind !== 'blog');
    const work = { id: 'work', kind: 'gallery', variant: 'classic', enabled: true, page: true };
    c.sections.push({ ...work, content: { layout: 'grid', items } } as PortfolioConfig['sections'][number], {
      id: 'notes',
      kind: 'blog',
      variant: 'classic',
      enabled: true,
      content: {
        items: [
          post('oldest', '2026-01-01'),
          post('newest', '2026-05-01'),
          post('hidden', '2026-06-01', { draft: true }),
          post('middle', '2026-03-01'),
          post('second', '2026-04-01')
        ]
      }
    });
    return { c, id: work.id };
  };
  const draw = (c: PortfolioConfig, more = {}) =>
    renderToStaticMarkup(createElement(Page, { config: c, registry, ...more }));

  it('draws the first 6 items and the newest 3 posts on the home page, each with a View all link', () => {
    const { c, id } = withPages();
    const html = draw(c);
    expect(html).toContain('Picture 6');
    expect(html).not.toContain('Picture 7');
    expect(html).toContain(`href="/${id}/">${SHELL_EN.viewAll}<`);
    expect(html).toContain(`href="/blog/">${SHELL_EN.viewAll}<`);
    for (const slug of ['newest', 'second', 'middle']) expect(html).toContain(`/blog/${slug}/`);
    expect(html).not.toContain('/blog/oldest/');
  });

  it('draws every item on a section page, with an h1 and no View all link', () => {
    const { c, id } = withPages();
    const html = draw(c, { only: [id], path: `${id}/` });
    expect(html).toContain('Picture 8');
    expect(html).toContain('<h1');
    expect(html).not.toContain(SHELL_EN.viewAll);
    expect(html).not.toContain('id="notes"');
    expect(draw(c, { only: ['notes'] })).toContain('/blog/oldest/');
  });

  it('shows every item in the builder preview', () => {
    const { c } = withPages();
    expect(draw(c, { cut: false })).not.toContain(SHELL_EN.viewAll);
  });

  it('reports a page on a kind without a list, and an id the site takes', () => {
    const { c, id } = withPages();
    expect(paths(c)).toEqual([]);
    const at = c.sections.findIndex((s) => s.id === id);
    const taken = structuredClone(c);
    taken.sections[at]!.id = 'ar';
    expect(paths(taken)).toContain(`sections[${at}].id`);
    const hero = structuredClone(c);
    const h = hero.sections.findIndex((s) => s.kind === 'hero');
    hero.sections[h]!.page = true;
    expect(paths(hero)).toContain(`sections[${h}].page`);
  });
});

describe('videos', () => {
  const withVideo = () => {
    const c = structuredClone(demoConfig) as PortfolioConfig;
    c.assets = {
      ...c.assets,
      clip: {
        path: 'uploads/0123456789abcdef.mp4',
        width: 640,
        height: 360,
        alt: 'A logo turning',
        decorative: false,
        bytes: 9000,
        poster: 'still'
      },
      still: { path: 'uploads/0123456789abcdef.webp', width: 640, height: 360, alt: '', decorative: true, bytes: 900 }
    };
    const items = [{ image: { asset: 'clip' } }];
    c.sections.push({
      id: 'reel',
      kind: 'gallery',
      variant: 'classic',
      enabled: true,
      content: { layout: 'grid', items }
    } as PortfolioConfig['sections'][number]);
    return c;
  };

  it('draws a gallery video as a muted looping video on its poster, named by its alt text', () => {
    const html = renderToStaticMarkup(createElement(Page, { config: withVideo(), registry }));
    expect(html).toMatch(/<video[^>]*src="\/uploads\/0123456789abcdef\.mp4"/);
    expect(html).toContain('poster="/uploads/0123456789abcdef.webp"');
    expect(html).toContain('aria-label="A logo turning"');
    expect(html).toContain('loop=""');
    expect(paths(withVideo())).toEqual([]);
  });

  it('refuses a video as the avatar or a logo, and a poster that is not an uploaded picture', () => {
    const c = withVideo();
    c.profile.avatar = { asset: 'clip' };
    c.assets.clip!.poster = 'nothing';
    const projects = c.sections.findIndex((s) => s.kind === 'projects');
    const content = c.sections[projects]!.content as { items: { logo?: { asset: string } }[] };
    content.items[0]!.logo = { asset: 'clip' };
    expect(paths(c)).toEqual(
      expect.arrayContaining([
        'assets.clip.poster',
        'profile.avatar.asset',
        `sections[${projects}].content.items[0].logo.asset`
      ])
    );
  });
});

describe('look.textSize', () => {
  it('scales the root text size, also for a visitor theme, and writes nothing when unset', () => {
    const c = structuredClone(demoConfig);
    c.look.textSize = 20;
    c.look.visitorThemes = ['terminal'];
    const css = buildTokenCss(c);
    expect(css).toContain(`--content-width:48rem;--text-scale:1.25`);
    expect(css).toMatch(/:root\[data-theme='terminal'\]\{[^}]*--text-scale:1\.25/);
    expect(buildTokenCss(demoConfig)).not.toContain('--text-scale');
    expect(readFileSync(new URL('./page.css', import.meta.url), 'utf8')).toContain(
      'font-size: calc(var(--text-scale, 1) * 100%);'
    );
  });
});
