import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import {
  isHttps,
  isRealDate,
  isSafeHref,
  parseConfig,
  SCHEMA_VERSION,
  serializeConfig,
  THEME_OPTION_DEFAULTS,
  themeOptionValues,
  ThemeOptions,
  type PortfolioConfig
} from './index';

const clone = (): PortfolioConfig => structuredClone(demoConfig);

describe('isSafeHref', () => {
  it.each([
    'https://example.com',
    'https://example.com/a?b=1#c',
    'mailto:hassaan@example.com',
    'tel:+15550100',
    '#projects'
  ])('accepts %s', (href) => expect(isSafeHref(href)).toBe(true));
  it.each([
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    'data:text/html,hi',
    'http://example.com',
    '//example.com',
    ' https://example.com',
    'https://exa mple.com',
    'https:/example.com',
    '#',
    '#1abc',
    'vbscript:x',
    ''
  ])('rejects %j', (href) => expect(isSafeHref(href)).toBe(false));
});

describe('isHttps', () => {
  it.each(['https://example.com', 'HTTPS://Example.com', 'Https://example.com'])('takes %s', (href) =>
    expect(isHttps(href)).toBe(true)
  );
  it.each(['http://example.com', 'mailto:hassaan@example.com', '//example.com', '#about', 'https:', undefined])(
    'refuses %j',
    (href) => expect(isHttps(href)).toBe(false)
  );
});

describe('parseConfig', () => {
  it('accepts the demo config', () => {
    const r = parseConfig(clone());
    expect(r.ok ? [] : r.issues).toEqual([]);
  });

  it('round-trips to byte-identical JSON', () => {
    const first = parseConfig(clone());
    if (!first.ok) throw new Error('demo invalid');
    const once = serializeConfig(first.config);
    const second = parseConfig(JSON.parse(once));
    if (!second.ok) throw new Error('re-parse failed');
    expect(serializeConfig(second.config)).toBe(once);
  });

  it('rejects unknown keys', () => {
    const c = { ...clone(), extra: 1 };
    expect(parseConfig(c).ok).toBe(false);
  });

  it('names the allowed keys and values in its messages', () => {
    const c = clone() as unknown as { look: Record<string, unknown> };
    c.look.colour = 'red';
    c.look.radius = 'huge';
    const r = parseConfig(c);
    expect(r.ok ? [] : r.issues).toEqual([
      { path: 'look.radius', message: expect.stringContaining('"sharp"|"soft"|"round"|"pill"') },
      { path: 'look', message: expect.stringMatching(/^Unknown key "colour"\. Allowed: theme, .*radius/) }
    ]);
  });

  it('takes README blocks, and reports a card twice or too many text blocks', () => {
    const c = clone();
    const text = { type: 'text' as const, on: true, title: 'Now', body: ['I like **tea**.'] };
    c.readme = { blocks: [{ type: 'card', card: 'header', on: true }, text] };
    expect(parseConfig(c).ok).toBe(true);
    c.readme.blocks.push({ type: 'card', card: 'header', on: false }, ...Array.from({ length: 12 }, () => text));
    const r = parseConfig(c);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.issues).toContainEqual({ path: 'readme.blocks[2].card', message: 'Duplicate card' });
      expect(r.issues).toContainEqual({ path: 'readme.blocks[14]', message: 'Keep 12 or fewer text blocks' });
    }
  });

  it('reports duplicate section ids with a path', () => {
    const c = clone();
    c.sections.push({ ...c.sections[0]! });
    const r = parseConfig(c);
    expect(r.ok).toBe(false);
    if (!r.ok)
      expect(r.issues).toContainEqual({
        path: `sections[${c.sections.length - 1}].id`,
        message: 'Duplicate section id'
      });
  });

  it('says "Required" for an empty required text', () => {
    const c = clone();
    c.profile.name = '';
    const r = parseConfig(c);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.issues).toContainEqual({ path: 'profile.name', message: 'Required' });
  });

  it('reports a missing asset and an unsafe social link', () => {
    const c = clone();
    c.profile.avatar = { asset: 'me' };
    c.profile.socials[0]!.href = 'javascript:alert(1)';
    const r = parseConfig(c);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.issues.map((i) => i.path)).toContain('profile.avatar.asset');
      expect(r.issues.map((i) => i.path)).toContain('profile.socials[0].href');
    }
  });

  it('needs alt text unless the image is decorative', () => {
    const c = clone();
    const meta = { path: 'uploads/a1.webp', width: 10, height: 10, alt: '', decorative: false, bytes: 1 };
    c.assets = { a1: meta };
    expect(parseConfig(c).ok).toBe(false);
    c.assets = { a1: { ...meta, decorative: true } };
    expect(parseConfig(c).ok).toBe(true);
  });

  it('accepts only an https site url', () => {
    const c = clone();
    c.site.url = 'https://example.com';
    expect(parseConfig(c).ok).toBe(true);
    for (const url of ['http://example.com', 'javascript:alert(1)', 'example.com']) {
      c.site.url = url;
      expect(parseConfig(c).ok).toBe(false);
    }
  });

  it('rejects section ids that are not anchors or are reserved', () => {
    for (const id of ['1abc', 'Hero', 'main', 'hero-title', 'a b']) {
      const c = clone();
      c.sections[0]!.id = id;
      expect(parseConfig(c).ok, id).toBe(false);
    }
  });

  it('rejects unsafe custom colours', () => {
    const c = clone();
    c.look.palette = { kind: 'custom', base: 'red;}body{x:', accent: '#fff' } as never;
    expect(parseConfig(c).ok).toBe(false);
  });
});

// Real site files of older versions, frozen as they shipped (demo data only): the oldest, one from the middle and
// the one before the current shape. Each must still load. Do not edit them; add a newer one when the shape changes.
describe('frozen older site files', () => {
  it.each([2, 15, 27])('loads the version %i file as the current version', (version) => {
    const raw = JSON.parse(readFileSync(new URL(`./fixtures/v${version}.config.json`, import.meta.url), 'utf8'));
    expect(raw.schemaVersion).toBe(version);
    const r = parseConfig(raw);
    expect(r.ok ? [] : r.issues).toEqual([]);
    expect(r.ok && r.config.schemaVersion).toBe(SCHEMA_VERSION);
  });
});

describe('schema version 3', () => {
  it('reads every older version as the current one', () => {
    expect(SCHEMA_VERSION).toBeGreaterThanOrEqual(3);
    for (let schemaVersion = 1; schemaVersion < SCHEMA_VERSION; schemaVersion++) {
      const r = parseConfig({ ...structuredClone(demoConfig), schemaVersion });
      expect(r.ok && r.config.schemaVersion).toBe(SCHEMA_VERSION);
    }
    expect(parseConfig({ ...structuredClone(demoConfig), schemaVersion: SCHEMA_VERSION + 1 }).ok).toBe(false);
  });

  it('takes a hex moving background colour and nothing else', () => {
    const c = clone();
    c.look.colors = { canvas: '#ff0000' };
    expect(parseConfig(c).ok).toBe(true);
    for (const canvas of ['red', '#ffff', 'ff0000'])
      expect(parseConfig({ ...c, look: { ...c.look, colors: { canvas } } }).ok).toBe(false);
    // v10: four parts can have a colour; any other key is still refused.
    const parts = { avatarRing: '#ff0000', button: '#f00', tag: '#00ff00', title: '#0000ff' };
    expect(parseConfig({ ...c, look: { ...c.look, colors: parts } }).ok).toBe(true);
    expect(parseConfig({ ...c, look: { ...c.look, colors: { button: 'red' } } }).ok).toBe(false);
    expect(parseConfig({ ...c, look: { ...c.look, colors: { card: '#ff0000' } } }).ok).toBe(false);
  });

  it('takes up to three theme ids a visitor may switch to', () => {
    const c = clone();
    c.look.visitorThemes = ['terminal', 'forge'];
    expect(parseConfig(c).ok).toBe(true);
    const bad = (visitorThemes: unknown) => parseConfig({ ...c, look: { ...c.look, visitorThemes } });
    const r = bad(['neon']);
    expect(!r.ok && r.issues[0]?.path).toBe('look.visitorThemes[0]');
    expect(bad(['terminal', 'forge', 'paper', 'studio']).ok).toBe(false);
    expect(bad('terminal').ok).toBe(false);
  });

  it.each(['sparks', 'orbit'])('gives a v7 hero with the removed game %s the memory grid', (game) => {
    const old = { ...clone(), schemaVersion: 7 };
    const hero = old.sections.find((s) => s.kind === 'hero')!;
    (hero.content as { game?: string }).game = game;
    const r = parseConfig(old);
    expect(r.ok && r.config.sections.find((s) => s.kind === 'hero')?.content).toMatchObject({ game: 'pairs' });
  });

  it('gives a v16 hero with the removed game stack the snake, once, in game and games', () => {
    const old = { ...clone(), schemaVersion: 16 };
    const hero = old.sections.find((s) => s.kind === 'hero')!;
    Object.assign(hero.content as object, { game: 'stack', games: ['stack', 'snake', 'runner'] });
    const r = parseConfig(old);
    expect(r.ok && r.config.sections.find((s) => s.kind === 'hero')?.content).toMatchObject({
      game: 'snake',
      games: ['snake', 'runner']
    });
  });

  it('gives a v31 hero with the removed game blocks the chase, once, in game and games', () => {
    const old = { ...clone(), schemaVersion: 31 };
    const hero = old.sections.find((s) => s.kind === 'hero')!;
    Object.assign(hero.content as object, { game: 'blocks', games: ['blocks', 'chase', 'runner'] });
    const r = parseConfig(old);
    expect(r.ok && r.config.sections.find((s) => s.kind === 'hero')?.content).toMatchObject({
      game: 'chase',
      games: ['chase', 'runner']
    });
  });

  it('accepts look.style parts and rejects an unknown option', () => {
    const c = structuredClone(demoConfig);
    c.look.style = { avatar: 'hexagon', nodes: 'plus', background: 'aurora' };
    expect(parseConfig(c).ok).toBe(true);
    c.look.style = { avatar: 'star' as never };
    expect(parseConfig(c).ok).toBe(false);
  });
});

describe('schema version 19', () => {
  it('reads a version 18 file and takes site.cv', () => {
    const old = { ...clone(), schemaVersion: 18 };
    expect(parseConfig(old).ok).toBe(true);
    const c = clone();
    c.site.cv = { path: 'uploads/my-cv.pdf' };
    expect(parseConfig(c).ok).toBe(true);
    for (const path of ['uploads/cv.docx', 'uploads/CV.pdf', 'cv.pdf', 'uploads/a/b.pdf']) {
      c.site.cv = { path };
      expect(parseConfig(c).ok).toBe(false);
    }
  });
});

describe('schema version 19: an older file keeps the texture it drew', () => {
  const texture = (theme: string, variant: string, schemaVersion = 18) => {
    const old = { ...clone(), schemaVersion };
    Object.assign(old.look, { theme });
    Object.assign(old.decor.texture, { variant, intensity: 30 });
    const r = parseConfig(old);
    expect(r.ok).toBe(true);
    if (!r.ok) throw new Error(r.issues[0]?.message);
    return r.config.decor.texture;
  };

  it.each(['classic', 'forge', 'studio'])('%s drew no texture, so any becomes none', (theme) => {
    for (const variant of ['scanlines', 'grain', 'noise'])
      expect(texture(theme, variant), variant).toEqual({ variant: 'none', intensity: 30 });
  });

  it('Terminal keeps its scan lines; noise and grain, which drew nothing, become none', () => {
    expect(texture('terminal', 'scanlines').variant).toBe('scanlines');
    expect(texture('terminal', 'grain').variant).toBe('none');
    expect(texture('terminal', 'noise', 3).variant).toBe('none');
  });

  it('Paper drew its grain for any texture, so it becomes grain, at the same strength', () => {
    for (const variant of ['scanlines', 'noise', 'grain'])
      expect(texture('paper', variant), variant).toEqual({ variant: 'grain', intensity: 30 });
    expect(texture('paper', 'none').variant).toBe('none');
  });

  it('a version 19 file is drawn as written', () => {
    expect(texture('classic', 'scanlines', 19).variant).toBe('scanlines');
  });
});

describe('chrome.navSections', () => {
  it('takes up to 8 unique ids and refuses the rest', () => {
    const c = clone();
    c.chrome.navSections = ['about', 'my-work'];
    expect(parseConfig(c).ok).toBe(true);
    for (const ids of [['a', 'a'], ['Bad'], ['1x'], Array.from({ length: 9 }, (_, i) => `s${i}`)]) {
      c.chrome.navSections = ids;
      expect(parseConfig(c).ok).toBe(false);
    }
  });
});

describe('schema version 15', () => {
  it.each([
    ['classic', 'default'],
    ['terminal', 'phosphor'],
    ['forge', 'ember']
  ] as const)('a %s file at the previous version still loads', (theme, palette) => {
    const old = { ...clone(), schemaVersion: SCHEMA_VERSION - 1 };
    old.look = { ...old.look, theme, palette };
    const r = parseConfig(old);
    expect(r.ok && r.config.schemaVersion).toBe(SCHEMA_VERSION);
    expect(r.ok && r.config.look.theme).toBe(theme);
  });

  it('takes each theme its own choices and rejects others', () => {
    const c = clone();
    c.look.themeOptions = {
      terminal: { prompt: 'hassaan@example', cursor: 'bar' },
      forge: { sparks: 'none' },
      paper: { dropCap: false },
      studio: { tiles: 'six' }
    };
    expect(parseConfig(c).ok).toBe(true);
    const bad = (themeOptions: unknown) => parseConfig({ ...c, look: { ...c.look, themeOptions } }).ok;
    expect(bad({ terminal: { prompt: 'Guest@Portfolio' } })).toBe(false);
    expect(bad({ terminal: { prompt: 'no-at-sign' } })).toBe(false);
    expect(bad({ forge: { cursor: 'bar' } })).toBe(false);
    expect(bad({ classic: {} })).toBe(false);
  });

  it('fills defaults: the first choice of each list, and only for the theme asked', () => {
    for (const [theme, defaults] of Object.entries(THEME_OPTION_DEFAULTS)) {
      const shape = ThemeOptions.shape[theme as keyof typeof THEME_OPTION_DEFAULTS].unwrap().shape;
      expect(Object.keys(defaults).sort()).toEqual(Object.keys(shape).sort());
      for (const [key, value] of Object.entries(defaults)) {
        const field = (shape as Record<string, { unwrap: () => unknown }>)[key]!.unwrap();
        if (field && typeof field === 'object' && 'options' in field)
          expect(value).toBe((field as { options: string[] }).options[0]);
      }
    }
    expect(themeOptionValues({ terminal: { cursor: 'bar' } }, 'terminal')).toEqual({
      prompt: 'guest@portfolio',
      cursor: 'bar'
    });
    expect(themeOptionValues({ terminal: { cursor: 'bar' } }, 'classic')).toEqual({});
    expect(themeOptionValues(undefined, 'paper')).toEqual({ columns: 'two', dropCap: true, rule: 'hair' });
  });
});

describe('schema version 2', () => {
  it('accepts the new social kinds and a logo, and checks the logo reference', () => {
    const c = structuredClone(demoConfig);
    c.profile.socials.push({ kind: 'discord', handle: 'hassaan', href: 'https://example.com/discord' });
    c.site.logo = { asset: 'builtin:pixel-dev' };
    expect(parseConfig(c).ok).toBe(true);
    c.site.logo = { asset: 'missing' };
    const r = parseConfig(c);
    expect(!r.ok && r.issues.map((i) => i.path)).toContain('site.logo.asset');
  });
});

describe('isRealDate', () => {
  it.each(['2026-01', '2026-12', '2024-02-29', '2026-01-31'])('accepts %s', (d) => expect(isRealDate(d)).toBe(true));
  it.each(['2026-13', '2026-00', '2025-02-29', '2026-04-31', '2026-01-00'])('rejects %s', (d) =>
    expect(isRealDate(d)).toBe(false)
  );
});

describe('schema version 20', () => {
  it('reads a version 19 file as it is: the marks are in the text, so no field changes', () => {
    const old = { ...clone(), schemaVersion: 19 };
    old.profile.bio = ['I build ==fast== apps, 2 * 3 * 4.'];
    const r = parseConfig(old);
    expect(r.ok && r.config.schemaVersion).toBe(SCHEMA_VERSION);
    expect(r.ok && r.config.profile.bio).toEqual(old.profile.bio);
  });
});

describe('schema version 21', () => {
  it('reads a version 20 file as it is, and takes the highlights and blog section kinds', () => {
    const old = { ...clone(), schemaVersion: 20 };
    const r = parseConfig(old);
    expect(r.ok && r.config.schemaVersion).toBe(SCHEMA_VERSION);
    expect(r.ok && r.config.sections).toEqual(old.sections);
    for (const kind of ['highlights', 'blog'] as const) {
      const section = { id: kind, kind, variant: 'classic', enabled: true, content: { items: [] } };
      expect(parseConfig({ ...clone(), sections: [section] }).ok, kind).toBe(true);
    }
  });
});
