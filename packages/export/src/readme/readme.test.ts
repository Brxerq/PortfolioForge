import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { SCENE_DATA, SCENE_WEATHER } from '@portfolioforge/engine';
import { GAME_IDS, PortfolioConfig, README_CARDS, type GameId, type SectionInstance } from '@portfolioforge/schema';
import { contrast, themes } from '@portfolioforge/themes';
import { SPOTLIGHT, wrap } from './cards';
import { profileReadme, readmeBlocks, readmeFromPage, readmeLooked, readmeParts } from './index';
import { README_SCENES } from './scenes';
import { firstGame } from './games';

/** Fails unless the text is one well-formed element tree (as in packages/engine/src/export-svg.test.ts). */
function checkXml(xml: string) {
  const open: string[] = [];
  let roots = 0;
  let i = 0;
  while (i < xml.length) {
    const lt = xml.indexOf('<', i);
    const text = xml.slice(i, lt < 0 ? xml.length : lt);
    expect(text.includes('>'), `stray ">" in "${text}"`).toBe(false);
    for (const amp of text.matchAll(/&/g)) expect(text.slice(amp.index)).toMatch(/^&(amp|lt|gt|quot|apos);/);
    if (lt < 0) break;
    const gt = xml.indexOf('>', lt);
    expect(gt, 'tag not closed').toBeGreaterThan(lt);
    const tag = xml.slice(lt + 1, gt);
    if (tag.startsWith('/')) {
      expect(open.pop()).toBe(tag.slice(1));
    } else {
      const selfClosing = tag.endsWith('/');
      const [, name, attrs] = /^([a-zA-Z]+)((?: [a-zA-Z][a-zA-Z0-9:-]*="[^"<]*")*) ?\/?$/.exec(tag) ?? [];
      expect(name, `bad tag <${tag}>`).toBeTruthy();
      for (const amp of attrs!.matchAll(/&/g)) expect(attrs!.slice(amp.index)).toMatch(/^&(amp|lt|gt|quot|apos);/);
      const names = [...attrs!.matchAll(/ ([a-zA-Z][a-zA-Z0-9:-]*)=/g)].map((m) => m[1]);
      expect(new Set(names).size, `attribute twice in <${tag}>`).toBe(names.length);
      if (!open.length) roots++;
      if (!selfClosing) open.push(name!);
    }
    i = gt + 1;
  }
  expect(open).toEqual([]);
  expect(roots).toBe(1);
}

/**
 * No script, no event attribute, no foreign content, no SMIL, nothing loaded from elsewhere. The only links are
 * pictures inside the file and shapes, clips or gradients of the same file.
 */
function checkSafe(svg: string) {
  checkXml(svg);
  expect(svg).not.toMatch(/<script/i);
  expect(svg).not.toMatch(/\son[a-z]+\s*=/i);
  expect(svg).not.toMatch(/foreignObject/i);
  expect(svg).not.toMatch(/<(animate|set)\b/i);
  // A picture inside the file, or a shape, clip or gradient of the same file (a game's own art).
  const local = [...svg.matchAll(/ href="#([\w-]+)"|url\(#([\w-]+)\)/g)].map((m) => m[1] ?? m[2]!);
  const ids = new Set([...svg.matchAll(/ id="([\w-]+)"/g)].map((m) => m[1]!));
  expect(local.filter((id) => !ids.has(id))).toEqual([]);
  expect(
    svg.replace(/ href="data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+"/g, '').replace(/ href="#[\w-]+"/g, '')
  ).not.toMatch(/href/i);
  expect(svg.replace(/url\(#[\w-]+\)/g, '')).not.toMatch(/url\(|@import/i);
  // The namespace is the only address in the file.
  expect(svg.replace('xmlns="http://www.w3.org/2000/svg"', '')).not.toMatch(/https?:/i);
}

/** The shape each text role sits on (ROLES in cards.ts); the other roles sit on the card. */
const BACK: Record<string, string> = { tag: 'chip', bt: 'bar', on: 'tile' };

/** Every text colour in the card with the colour of the shape it sits on: [ink, backdrop, what]. */
function textOn(svg: string): [string, string, string][] {
  const fillOf = (cls: string) => new RegExp(`<rect [^>]*class="${cls}" fill="([^"]+)"`).exec(svg)?.[1];
  return [...svg.matchAll(/<(?:text|tspan)\b[^>]* class="([a-z]+)" fill="([^"]+)"/g)].map(([, cls, fill]) => {
    const back = BACK[cls!] ?? 'card';
    expect(fillOf(back), `${cls} has no ${back} under it`).toBeTruthy();
    return [fill!, fillOf(back)!, `${cls} on ${back}`];
  });
}

/** Two hex colours mixed, `t` of the second. */
const mix = (a: string, b: string, t: number) =>
  '#' +
  [1, 3, 5]
    .map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t))
    .map((n) => n.toString(16).padStart(2, '0'))
    .join('');

const section = (id: string, kind: SectionInstance['kind'], content: unknown): SectionInstance => ({
  id,
  kind,
  variant: 'classic',
  enabled: true,
  content
});

/** The demo with all three content cards and a site address. */
function full(): PortfolioConfig {
  const c = structuredClone(demoConfig);
  c.site.url = 'https://example.com/hassaan';
  c.sections = [
    section('skills', 'skills', {
      items: Array.from({ length: 80 }, (_, i) => ({ name: `Skill number ${i}`, group: 'Tools' }))
    }),
    section('stats', 'stats', {
      items: [
        { label: 'Years of work', number: 8 },
        { label: 'Projects shipped', number: 1234.5, suffix: '+' }
      ]
    }),
    section('projects', 'projects', {
      items: Array.from({ length: 8 }, (_, i) => ({
        id: `p${i}`,
        title: `Demo project ${i}`,
        role: 'Lead developer at Acme Labs',
        description: 'A made-up shop for an invented company. '.repeat(10),
        link: i === 0 ? 'https://example.com/shop' : undefined,
        skills: ['TypeScript', 'React'],
        client: false
      }))
    }),
    section('experience', 'experience', {
      items: Array.from({ length: 4 }, (_, i) => ({
        id: `job${i}`,
        company: `Acme Labs ${i}`,
        current: i === 0,
        side: false,
        positions: [
          { title: 'Lead developer', start: '03.2024', where: 'Remote', highlights: [], skills: [] },
          { title: 'Developer', start: '2021', end: '02.2024', highlights: [], skills: [] }
        ]
      }))
    }),
    section('education', 'education', {
      items: Array.from({ length: 5 }, (_, i) => ({
        school: `Example University ${i}`,
        degree: 'BSc Computer Science',
        start: '2015',
        end: '2019',
        open: false,
        skills: []
      })),
      certifications: Array.from({ length: 6 }, (_, i) => ({
        title: `Demo certificate ${i}`,
        by: 'Acme Labs',
        date: '2023'
      }))
    })
  ];
  return PortfolioConfig.parse(c);
}

/** `looked()` with the demo hero and its games: `game` and, when given, the ticked `games`. */
function playing(look: Partial<PortfolioConfig['look']>, game?: GameId, games?: GameId[]): PortfolioConfig {
  const c = looked(look);
  const hero = structuredClone(demoConfig.sections.find((s) => s.kind === 'hero')!);
  Object.assign(hero.content as object, { game, games });
  c.sections.unshift(hero);
  return PortfolioConfig.parse(c);
}

const paths = (files: { path: string }[]) => files.map((f) => f.path);
const both = (...names: string[]) => names.flatMap((n) => [`cards/${n}-light.svg`, `cards/${n}-dark.svg`]);
const card = (files: { path: string; content: string }[], name: string) =>
  files.find((f) => f.path === `cards/${name}.svg`)!.content;

/** `full()` with a look and, when given, a built-in scene in a hero section. */
function looked(look: Partial<PortfolioConfig['look']>, scene?: string): PortfolioConfig {
  const c = full();
  c.look = { ...c.look, ...look };
  if (look.theme && !look.palette) c.look.palette = themes[look.theme]!.palettes[0].id;
  if (scene) {
    const hero = structuredClone(demoConfig.sections.find((s) => s.kind === 'hero')!);
    (hero.content as { scene?: unknown }).scene = { asset: `builtin:${scene}` };
    c.sections.unshift(hero);
  }
  return PortfolioConfig.parse(c);
}

describe('profileReadme', () => {
  it('gives README.md first, then a light and a dark file of each card in order', () => {
    expect(paths(profileReadme(full()))).toEqual([
      'README.md',
      ...both('header', 'skills', 'stats', 'experience', 'projects', 'education')
    ]);
  });

  it('gives the same files for the same config', () => {
    const config = full();
    expect(profileReadme(config)).toEqual(profileReadme(config));
    expect(profileReadme(structuredClone(config))).toEqual(profileReadme(config));
  });

  it('refers to every card it writes, and to no other', () => {
    const [readme, ...cards] = profileReadme(full());
    const refs = [...readme!.content.matchAll(/(?:srcset|src)="(cards\/[a-z-]+\.svg)"/g)].map((m) => m[1]);
    expect(refs.sort()).toEqual(paths(cards).sort());
    expect(readme!.content.match(/cards\//g)).toHaveLength(cards.length);
  });

  it("switches each card by the visitor's colour scheme with <picture>", () => {
    const readme = profileReadme(full())[0]!.content;
    expect(readme).toContain(
      '<a href="https://example.com/hassaan"><picture><source media="(prefers-color-scheme: dark)" srcset="cards/header-dark.svg">' +
        '<img src="cards/header-light.svg" alt="Hassaan: Full-stack developer"></picture></a>'
    );
    // One line each: a blank line inside would end the HTML block.
    const pictures = readme.split('\n').filter((l) => l.includes('<picture>'));
    expect(pictures).toHaveLength(6);
    for (const line of pictures)
      expect(line).toMatch(/^(<a href="[^"]+">)?<picture><source [^>]+><img [^>]+><\/picture>(<\/a>)?$/);
  });

  it('links to site.url and the safe links, and leaves tel: out', () => {
    const c = full();
    c.profile.socials.push({ kind: 'phone', handle: '555', href: 'tel:+15550100' });
    const readme = profileReadme(c)[0]!.content;
    expect(readme).toContain('](https://example.com/hassaan)');
    expect(readme).toContain('](https://github.com/example)');
    expect(readme).toContain('](mailto:hassaan@example.com)');
    expect(readme).toContain('- [Demo project 0](https://example.com/shop)');
    expect(readme).not.toContain('tel:');
  });

  it('has no site link without site.url', () => {
    const c = full();
    delete c.site.url;
    expect(profileReadme(c)[0]!.content).not.toContain('Portfolio:');
  });

  it('keeps the bio grammar and nothing else', () => {
    const c = full();
    c.profile.bio = [
      'I build **fast** and *kind* apps, see [my shop](https://example.com/a(b)).',
      'Not a [bad link](javascript:alert(1)) or [phone](tel:5550100) or <img src=x onerror=alert(1)>.'
    ];
    const readme = profileReadme(c)[0]!.content;
    expect(readme).toContain('I build **fast** and *kind* apps, see [my shop](https://example.com/a%28b)\\).');
    expect(readme).toContain('Not a bad link\\)');
    expect(readme).not.toContain('javascript:');
    expect(readme).not.toMatch(/<img src=x/);
    expect(readme).toContain('&lt;img src=x onerror=alert\\(1\\)&gt;');
  });

  it('encodes link characters that would end a link early', () => {
    const c = full();
    c.profile.bio = ['See [a](https://example.com/a\\) and [b](https://example.com/b"c\'d[e]).'];
    c.profile.socials = [{ kind: 'website', handle: 'site', href: 'https://example.com/x\\' }];
    const readme = profileReadme(c)[0]!.content;
    expect(readme).toContain('[a](https://example.com/a%5C)');
    expect(readme).toContain('[b](https://example.com/b%22c%27d%5Be%5D)');
    expect(readme).toContain('[site](https://example.com/x%5C)');
  });

  it('keeps a link with the scheme in capitals, as the site does', () => {
    const c = full();
    c.profile.bio = ['See [my shop](HTTPS://example.com/shop).'];
    expect(profileReadme(c)[0]!.content).toContain('[my shop](HTTPS://example.com/shop)');
  });

  it('keeps bare addresses, mentions and issue numbers as plain text', () => {
    const c = full();
    const bare =
      'see https://example.com/a, http://example.com/b, www.example.com, hassaan@example.com, @example and #123';
    c.profile.name = `Hassaan ${bare}`;
    c.readme = { blocks: readmeBlocks(c), name: true };
    c.profile.bio = [`Bio: ${bare}. Kept: [mine](https://example.com/mine).`];
    (c.sections[2]!.content as { items: { title: string }[] }).items[0]!.title = `Shop ${bare}`;
    const readme = profileReadme(c)[0]!.content;
    // Outside the links the person wrote, nothing GitHub would turn into a link or a mention.
    // An alt text and the site link are attributes: GitHub links nothing inside one.
    const plain = readme.replace(/\]\([^)\s]*\)/g, ']').replace(/ (alt|href)="[^"]*"/g, '');
    expect(plain).not.toMatch(/https?:\/\/|www\.|@[a-z0-9]|#\d/i);
    expect(readme).toContain('[mine](https://example.com/mine)');
    const lines = readme.split('\n');
    expect(lines[0]).toContain('www\u2060.example.com');
    expect(lines.find((l) => l.startsWith('Bio:'))).toContain('@\u2060example and \\#\u2060123');
    expect(lines.find((l) => l.startsWith('- [Shop'))).toContain('https:\u2060//example.com/a');
  });

  it('escapes a nasty name in the README and in every card', () => {
    const c = full();
    c.profile.name = 'Hassaan <script>&"\'\u0001\n# [x](javascript:1)';
    c.profile.headline = '<b>Full-stack</b> & "more"';
    c.readme = { blocks: readmeBlocks(c), name: true };
    const [readme, ...cards] = profileReadme(c);
    expect(readme!.content).not.toMatch(/<script|<b>/);
    expect(readme!.content.split('\n')[0]).toBe('# Hassaan &lt;script&gt;&amp;"\' \\# \\[x\\]\\(javascript:1\\)');
    for (const card of cards) checkSafe(card.content);
    expect(cards[0]!.content).toContain('Hassaan &lt;script&gt;&amp;&quot;&apos;');
    expect(cards[0]!.content).not.toContain('\u0001');
    // Characters XML 1.0 forbids: a non-character and a lone surrogate would break the whole image.
    c.profile.name = `Hassaan${String.fromCharCode(0xfffe)}${String.fromCharCode(0xd800)}x`;
    const again = profileReadme(c);
    for (const f of again) expect(f.content).not.toMatch(/[\uFFFE\uD800]/);
    expect(again[1]!.content).toContain('<title>Hassaanx: ');
  });

  it('keeps a long number whole and puts a space before the role', () => {
    const c = full();
    c.sections[1]!.content = { items: [1, 2, 3, 4].map(() => ({ label: 'Lines', number: 1e9, suffix: 'thousand' })) };
    const files = profileReadme(c);
    expect(card(files, 'stats-light')).toContain('>1000000000thousand</text>');
    expect(card(files, 'projects-light')).toContain('<tspan dx="8" font-size="13" class="mu"');
    expect(card(files, 'projects-light')).toContain('>· Lead developer at Acme Labs</tspan>');
    // Studio draws each number on a tile: still whole.
    c.look = { ...c.look, theme: 'studio', palette: 'poster' };
    expect(card(profileReadme(c), 'stats-dark')).toContain('>1000000000thousand</text>');
  });

  it('gives fewer cards, not broken ones, when sections are off or empty', () => {
    const c = full();
    c.sections[0]!.enabled = false;
    c.sections[1]!.content = { items: [] };
    c.sections[2]!.content = { nonsense: true };
    c.sections[3]!.enabled = false;
    c.sections[4]!.content = { items: [], certifications: [] };
    const files = profileReadme(c);
    expect(paths(files)).toEqual(['README.md', ...both('header')]);
    files.slice(1).forEach((f) => checkSafe(f.content));
    c.sections = [];
    c.profile.headline = '';
    c.profile.bio = [];
    c.profile.socials = [];
    delete c.site.url;
    const bare = profileReadme(c);
    expect(paths(bare)).toEqual(['README.md', ...both('header')]);
    // No `# name` line by default: the header card shows the name.
    expect(bare[0]!.content).toBe(
      '<picture><source media="(prefers-color-scheme: dark)" srcset="cards/header-dark.svg">' +
        '<img src="cards/header-light.svg" alt="Hassaan"></picture>\n'
    );
    bare.slice(1).forEach((f) => checkSafe(f.content));
  });

  it('cuts long text and caps rows, so it fits', () => {
    const c = full();
    c.profile.name = 'H'.repeat(80);
    const files = profileReadme(c);
    expect(card(files, 'header-light')).toContain('…');
    expect(card(files, 'skills-light')).toMatch(/\+\d+ more/);
    expect(card(files, 'projects-light')).toContain('+2 more');
    expect(card(files, 'projects-light').match(/Demo project \d<\/tspan>/g)).toHaveLength(6);
    // Every theme cuts a long name, under a scene too.
    for (const theme of Object.keys(themes) as (keyof typeof themes)[]) {
      const long = looked({ theme }, 'scene-winter-cabin');
      long.profile.name = 'H'.repeat(80);
      const cards = profileReadme(long).slice(1);
      cards.forEach((f) => checkSafe(f.content));
      expect(card(cards, 'header-dark'), theme).toContain('…');
    }
  });

  it('draws every theme, palette and mode safely, with text that passes AA', () => {
    const c = full();
    c.look.mode = 'system';
    const looks: PortfolioConfig['look'][] = [
      ...Object.values(themes).flatMap((t) => t.palettes.map((p) => ({ ...c.look, theme: t.id, palette: p.id }))),
      ...Object.values(themes).flatMap((t) =>
        [
          ['#2d6a4f', '#e76f51'],
          ['#ffff00', '#ffffff']
        ].map(([base, accent]) => ({
          ...c.look,
          theme: t.id,
          palette: { kind: 'custom' as const, base: base!, accent: accent! }
        }))
      )
    ];
    for (const look of looks) {
      for (const mode of ['light', 'dark', 'system'] as const) {
        const files = profileReadme({ ...c, look: { ...look, mode } }).slice(1);
        files.forEach((f) => checkSafe(f.content));
        // The README switches the files, so no file switches by itself; a fixed mode draws both alike.
        expect(files[0]!.content).not.toContain('prefers-color-scheme');
        expect(files[0]!.content === files[1]!.content, `${look.theme} ${mode}`).toBe(mode !== 'system');
        for (const f of files)
          for (const [ink, back, what] of textOn(f.content))
            expect(contrast(ink, back), `${look.theme} ${mode} ${f.path} ${what}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('the contrast check sees the backdrop each text is drawn on', () => {
    const files = profileReadme(looked({ theme: 'studio', mode: 'light' }));
    const svg = card(files, 'skills-light');
    expect(textOn(svg).some(([, , what]) => what === 'tag on chip')).toBe(true);
    expect(textOn(card(files, 'header-light')).every(([, , what]) => what === 'on on tile')).toBe(true);
    expect(textOn(card(profileReadme(looked({ theme: 'terminal' })), 'header-light')).map((t) => t[2])).toContain(
      'bt on bar'
    );
    // White text on a light chip must be caught.
    const bad = svg.replace(/class="tag" fill="[^"]*"/, 'class="tag" fill="#ffffff"');
    expect(textOn(bad).some(([ink, back]) => contrast(ink, back) < 4.5)).toBe(true);
  });

  it('draws each theme in its own hand', () => {
    const of = (name: string, theme: keyof typeof themes, look: Partial<PortfolioConfig['look']> = {}) =>
      card(profileReadme(looked({ theme, mode: 'dark', ...look })), `${name}-dark`);
    // Terminal: mono type, the prompt and a cursor.
    expect(of('header', 'terminal')).toContain('font-family="ui-monospace,');
    expect(of('header', 'terminal')).toContain('>guest@portfolio:~$</tspan>');
    expect(of('header', 'terminal', { themeOptions: { terminal: { prompt: 'hassaan@example' } } })).toContain(
      '>hassaan@example:~$</tspan>'
    );
    expect(of('skills', 'terminal')).toContain('>$</tspan>');
    // Paper: serif type and ruled lines; the heading's rule follows the theme's `rule`.
    expect(of('header', 'paper')).toContain('font-family="Georgia,');
    expect(of('header', 'paper').match(/<rect [^>]*class="fg"/g)).toHaveLength(3);
    expect(of('skills', 'paper', { themeOptions: { paper: { rule: 'heavy' } } })).toContain('height="3" class="hd"');
    // Studio: an accent tile, heavy capitals, a thick edge.
    expect(of('header', 'studio')).toContain('class="tile"');
    expect(of('header', 'studio')).toContain('>HASSAAN</text>');
    expect(of('header', 'studio')).toContain('stroke-width="3" class="poster"');
    expect(of('stats', 'studio').match(/class="tile"/g)).toHaveLength(2);
    // Midnight: the light from the top, sparks, and the name as pixels, not text.
    expect(of('header', 'forge')).toContain('<radialGradient id="s"');
    expect(of('header', 'forge')).toContain('shape-rendering="crispEdges"');
    expect(of('header', 'forge')).toMatch(/opacity="0\.9" class="ac"/);
    expect(of('header', 'forge')).not.toContain('>Hassaan</text>');
    const plain = of('header', 'forge', {
      themeOptions: { forge: { spotlight: 'off', sparks: 'none', nameplate: 'plain' } }
    });
    expect(plain).toContain('>Hassaan</text>');
    expect(plain).not.toMatch(/radialGradient|crispEdges|opacity=/);
    // A name the plate has no letters for is plain text.
    const c = looked({ theme: 'forge' });
    c.profile.name = 'حسان';
    expect(card(profileReadme(c), 'header-dark')).toContain('>حسان</text>');
    // Classic keeps its bar and sans type. No theme loads a font.
    expect(of('header', 'classic')).toContain('font-family="-apple-system,');
    for (const theme of Object.keys(themes) as (keyof typeof themes)[])
      expect(of('header', theme)).not.toMatch(/@font-face/);
  });

  it('follows the radius', () => {
    const corners = (radius: PortfolioConfig['look']['radius']) =>
      card(profileReadme(looked({ radius })), 'skills-light').match(/ rx="[\d.]+"/g);
    expect(new Set(corners('sharp'))).toEqual(new Set([' rx="0"', ' rx="1.5"']));
    expect(corners('pill')).toContain(' rx="20"');
    expect(corners('pill')).toContain(' rx="14"');
  });

  it("wears the person's own title and tag colours, moved until they pass AA", () => {
    const own = (svg: string) =>
      textOn(svg)
        .filter(([, , what]) => /^(hd|tag) /.test(what))
        .map((t) => t[0]);
    const strongest = Math.max(...Object.values(SPOTLIGHT));
    const bg = (svg: string) => /class="card" fill="([^"]+)"/.exec(svg)![1]!;
    const accent = (svg: string) => /stop-color="([^"]+)"/.exec(svg)![1]!;
    for (const theme of Object.values(themes))
      for (const pick of ['#ffff00', '#101010', '#e76f51'])
        for (const mode of ['light', 'dark'] as const) {
          const files = profileReadme(looked({ theme: theme.id, mode, colors: { title: pick, tag: pick } })).slice(1);
          const plain = profileReadme(looked({ theme: theme.id, mode })).slice(1);
          expect(own(card(files, `skills-${mode}`)).length).toBeGreaterThan(1);
          expect(own(card(files, `skills-${mode}`))).not.toEqual(own(card(plain, `skills-${mode}`)));
          for (const f of files)
            for (const [ink, back, what] of textOn(f.content)) {
              // Midnight's light from the top lies over the card: the worst case is its strongest.
              const under =
                theme.id === 'forge' && back === bg(f.content) ? mix(back, accent(f.content), strongest) : back;
              expect(contrast(ink, under), `${theme.id} ${mode} ${pick} ${what}`).toBeGreaterThanOrEqual(4.5);
            }
        }
  });

  it("keeps Midnight's text readable under its light from the top", () => {
    const strongest = Math.max(...Object.values(SPOTLIGHT));
    for (const p of [...themes.forge!.palettes, themes.forge!.customPalette!('#ffff00', '#ffffff').palette])
      for (const mode of ['light', 'dark'] as const)
        for (const ink of ['fg', 'fg-muted', 'link'] as const)
          expect(
            contrast(p[mode][ink], mix(p[mode].bg, p[mode].accent, strongest)),
            `${p.id} ${mode} ${ink}`
          ).toBeGreaterThanOrEqual(4.5);
  });

  it('has a small JPEG for every built-in scene', () => {
    expect(Object.keys(README_SCENES).sort()).toEqual(Object.keys(SCENE_DATA).sort());
    for (const [id, jpeg] of Object.entries(README_SCENES)) {
      expect(jpeg, id).toMatch(/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/=]+$/);
      expect(jpeg.length, id).toBeLessThan(200_000);
    }
  });

  it('puts the hero scene in the header card only when the hero has one', () => {
    for (const f of profileReadme(full()).slice(1)) expect(f.content).not.toContain('<image');
    const files = profileReadme(looked({}, 'pixel-scene-alpine-lake')).slice(1);
    for (const mode of ['light', 'dark']) {
      const header = card(files, `header-${mode}`);
      expect(header).toContain(`<image href="${README_SCENES['pixel-scene-alpine-lake']}"`);
      expect(header).toContain('height="420"');
    }
    for (const f of files.slice(2)) expect(f.content).not.toContain('<image');
    // A hero that is off, an uploaded picture and an unknown id: no scene.
    const off = looked({}, 'pixel-scene-alpine-lake');
    off.sections[0]!.enabled = false;
    const upload = looked({}, 'pixel-scene-alpine-lake');
    (upload.sections[0]!.content as { scene: unknown }).scene = { asset: 'upload:mine' };
    const unknown = looked({}, 'pixel-scene-alpine-lake');
    (unknown.sections[0]!.content as { scene: unknown }).scene = { asset: 'builtin:constructor' };
    for (const c of [off, upload, unknown]) expect(card(profileReadme(c), 'header-light')).not.toContain('<image');
  });

  it("moves every scene's weather with CSS only, and stops it for reduced motion", () => {
    for (const id of Object.keys(README_SCENES)) {
      const files = profileReadme(looked({ motion: 'subtle' }, id)).slice(1);
      files.forEach((f) => checkSafe(f.content));
      const header = card(files, 'header-light');
      const weather = SCENE_WEATHER[id];
      expect(weather, id).toBeTruthy();
      expect(header, id).toContain(weather!.ink);
      expect(header, id).toMatch(/<style>[^<]*@keyframes [^<]*<\/style>/);
      expect(header, id).toContain('@media (prefers-reduced-motion: reduce){.w{animation:none}}');
      // Every shape that moves has the class the reduced-motion rule stops.
      const moving = [...header.matchAll(/\.([a-z]\d)\{animation:/g)].map((m) => m[1]!);
      expect(moving.length, id).toBeGreaterThan(0);
      for (const cls of moving) expect(header, id).toContain(`class="w ${cls}"`);
      // look.motion "none": the same shapes, standing still.
      const still = card(profileReadme(looked({ motion: 'none' }, id)), 'header-light');
      expect(still, id).not.toMatch(/<style|animation|@keyframes/);
      expect(still, id).toContain('class="w ');
    }
  });

  // Every game in every theme, light and dark, moving and still: 90 header cards, so a longer time limit.
  it('draws a moving loop of every game in the header card, safe and small, in every theme', () => {
    for (const theme of Object.keys(themes) as (keyof typeof themes)[])
      for (const game of GAME_IDS) {
        const files = profileReadme(playing({ theme, motion: 'subtle' }, game)).slice(1);
        files.forEach((f) => checkSafe(f.content));
        for (const mode of ['light', 'dark']) {
          const header = card(files, `header-${mode}`);
          const at = `${theme} ${game} ${mode}`;
          expect(header, at).toContain(`<g data-game="${game}">`);
          expect(header.length, at).toBeLessThan(300_000);
          expect(header, at).toContain('@media (prefers-reduced-motion: reduce){.w{animation:none}}');
          // Every group that moves has the class the reduced-motion rule stops.
          const moving = [...header.matchAll(/\.(g\d+)\{animation:/g)].map((m) => m[1]!);
          expect(moving.length, at).toBeGreaterThan(0);
          for (const cls of moving) expect(header, at).toContain(`class="w ${cls}"`);
        }
        // look.motion "none": the same clip, standing still.
        const still = card(profileReadme(playing({ theme, motion: 'none' }, game)), 'header-light');
        expect(still, `${theme} ${game}`).not.toMatch(/<style|animation|@keyframes/);
        expect(still, game).toContain(`<g data-game="${game}">`);
      }
  }, 120_000);

  it('shows the game the hero opens with, and only with an enabled hero, a game and no scene', () => {
    const label = (id: GameId) => `<g data-game="${id}">`;
    expect(card(profileReadme(playing({}, 'snake')), 'header-light')).toContain(label('snake'));
    // The ticked games: `game` when it is ticked, else the first.
    expect(card(profileReadme(playing({}, 'snake', ['pairs', 'snake'])), 'header-light')).toContain(label('snake'));
    expect(card(profileReadme(playing({}, 'snake', ['blocks', 'fold'])), 'header-light')).toContain(label('blocks'));
    expect(firstGame({})).toBeUndefined();
    // No game, a hero that is off, and a scene, which the site shows in place of the games.
    const none = playing({});
    const off = playing({}, 'snake');
    off.sections[0]!.enabled = false;
    const scene = playing({}, 'snake');
    (scene.sections[0]!.content as { scene?: unknown }).scene = { asset: 'builtin:pixel-scene-alpine-lake' };
    for (const c of [none, off, scene]) expect(card(profileReadme(c), 'header-light')).not.toContain('data-game=');
    expect(card(profileReadme(scene), 'header-light')).toContain('<image href=');
  });

  it('keeps every card small', () => {
    for (const theme of Object.keys(themes) as (keyof typeof themes)[])
      for (const id of Object.keys(README_SCENES))
        for (const f of profileReadme(looked({ theme }, id)).slice(1))
          expect(f.content.length, `${theme} ${id} ${f.path}`).toBeLessThan(
            f.path.includes('header') ? 300_000 : 40_000
          );
  });

  it('without readme, gives the same files as every card on in the default order', () => {
    const c = full();
    const listed = { ...c, readme: { blocks: readmeBlocks(c) } };
    expect(profileReadme(PortfolioConfig.parse(listed))).toEqual(profileReadme(c));
  });

  it('adds a card the readme does not name, off, after the card before it', () => {
    const c = full();
    c.readme = {
      blocks: [
        { type: 'card', card: 'header', on: true },
        { type: 'text', on: true, body: ['Mine'] },
        { type: 'card', card: 'stats', on: true },
        { type: 'card', card: 'projects', on: true }
      ]
    };
    const order = readmeBlocks(PortfolioConfig.parse(c)).map((b) => (b.type === 'card' ? `${b.card}:${b.on}` : 'text'));
    expect(order).toEqual([
      'header:true',
      'bio:false',
      'links:false',
      'skills:false',
      'text',
      'stats:true',
      'experience:false',
      'projects:true',
      'education:false'
    ]);
  });

  it('follows the readme blocks: order, off, and the header alone', () => {
    const c = full();
    c.readme = {
      blocks: [
        { type: 'card', card: 'projects', on: true },
        { type: 'card', card: 'header', on: true },
        { type: 'card', card: 'skills', on: false }
      ]
    };
    const files = profileReadme(PortfolioConfig.parse(c));
    // Cards the list does not name are off.
    expect(paths(files)).toEqual(['README.md', ...both('projects', 'header')]);
    const readme = files[0]!.content;
    expect(readme.indexOf('cards/projects-')).toBeLessThan(readme.indexOf('cards/header-'));
    expect(readme).not.toContain('GitHub:');
    c.readme = { blocks: [{ type: 'card', card: 'header', on: true }] };
    expect(paths(profileReadme(PortfolioConfig.parse(c)))).toEqual(['README.md', ...both('header')]);
  });

  it("writes the person's own text as Markdown, escaped, with safe links only", () => {
    const c = full();
    c.readme = {
      blocks: [
        { type: 'card', card: 'header', on: true },
        {
          type: 'text',
          on: true,
          title: 'Now # [x](javascript:1)',
          body: [
            'I like **tea** and [my shop](https://example.com/shop).',
            '',
            'Not <b>html</b> or [bad](javascript:alert(1)).'
          ]
        },
        { type: 'text', on: false, title: 'Hidden', body: ['Not shown'] },
        { type: 'text', on: true, title: '', body: [''] }
      ]
    };
    const readme = profileReadme(PortfolioConfig.parse(c))[0]!.content;
    expect(readme).toContain('## Now \\# \\[x\\]\\(javascript:1\\)');
    expect(readme).toContain('I like **tea** and [my shop](https://example.com/shop).');
    expect(readme).toContain('Not &lt;b&gt;html&lt;/b&gt; or bad\\)');
    expect(readme).not.toMatch(/javascript:alert|<b>|Hidden|Not shown/);
    // An empty block writes nothing, so no blank heading.
    expect(readme).not.toMatch(/\n\n\n|## \n/);
  });

  it('marks a card whose section is off or empty, and leaves it out', () => {
    const c = full();
    c.sections[1]!.content = { items: [] };
    const parts = readmeParts(c);
    expect(parts.find((p) => p.card === 'stats')).toMatchObject({ on: true, empty: true, files: [] });
    expect(paths(profileReadme(c))).not.toContain('cards/stats-light.svg');
  });

  it('draws jobs as a timeline and schools as cards, capped with "+N more"', () => {
    const files = profileReadme(full());
    const jobs = card(files, 'experience-light');
    // 4 jobs of 2 roles: 6 rows, the rest counted.
    expect(jobs.match(/<circle /g)).toHaveLength(6);
    expect(jobs).toContain('+2 more');
    expect(jobs).toContain('>03.2024 – Present</text>');
    expect(jobs).toContain('>2021 – 02.2024</text>');
    expect(jobs).toContain('>Acme Labs 0 · Remote</text>');
    const school = card(files, 'education-light');
    expect(school.match(/Example University \d</g)).toHaveLength(4);
    expect(school).toContain('+1 more');
    expect(school).toContain('>2015 – 2019</text>');
    expect(school.match(/Demo certificate \d</g)).toHaveLength(4);
    expect(school).toContain('+2 more');
    // Certificates alone still make the card.
    const c = full();
    c.sections[4]!.content = { items: [], certifications: [{ title: 'Demo certificate', by: 'Acme Labs', date: '' }] };
    expect(card(profileReadme(c), 'education-dark')).toContain('>Demo certificate</tspan>');
  });

  it('plays a short entrance on every card, which reduced motion and look.motion "none" stop', () => {
    for (const motion of ['subtle', 'lively'] as const)
      for (const f of profileReadme(looked({ motion })).slice(1)) {
        checkSafe(f.content);
        expect(f.content, f.path).toMatch(/<style>[^<]*@keyframes a\{from\{opacity:0;[^<]*<\/style>/);
        expect(f.content, f.path).toContain('@media (prefers-reduced-motion: reduce){.w{animation:none}}');
        expect(f.content, f.path).toMatch(/<g class="w a" style="animation-delay:[\d.]+s">/);
      }
    const moving = profileReadme(looked({ motion: 'subtle' }));
    expect(card(moving, 'experience-light')).toContain('<g class="w c"');
    expect(card(moving, 'stats-light')).toContain('<g class="w b"');
    for (const f of profileReadme(looked({ motion: 'none' })).slice(1))
      expect(f.content, f.path).not.toMatch(/<style|animation|class="w /);
  });

  it('wraps a long numbers label onto a second line before cutting it', () => {
    expect(wrap('Countries served', 200, 13)).toEqual(['Countries served']);
    expect(wrap('Bookings with no admin work at all', 150, 13)).toEqual(['Bookings with no', 'admin work at all']);
    expect(wrap('Bookings with no admin work at all for any of the clinics', 150, 13)[1]).toMatch(/…$/);
    expect(wrap('Pneumonoultramicroscopicsilicovolcanoconiosis', 150, 13)).toHaveLength(1);
    const c = full();
    c.sections[1]!.content = {
      items: [1, 2, 3, 4].map((n) => ({ label: 'Bookings handled with no admin work', number: n }))
    };
    const stats = card(profileReadme(c), 'stats-light');
    expect(stats).toContain('>Bookings handled with</tspan>');
    expect(stats).toContain('<tspan x="24" dy="16">no admin work</tspan>');
  });

  it("draws each card's own README copy in place of the page, and never changes the page", () => {
    const c = full();
    const before = structuredClone(c.sections);
    c.readme = {
      blocks: readmeBlocks(c),
      name: true,
      own: {
        header: { name: 'Hassaan README', headline: 'Only in the README' },
        bio: { bio: ['A bio for **GitHub** only.'] },
        links: { links: [{ label: 'Blog', handle: 'example.com/blog', href: 'https://example.com/blog' }] },
        skills: { title: 'Tools', skills: ['Own skill'] },
        stats: { title: '', items: [{ label: 'Own number', number: 7, suffix: '%' }] },
        experience: {
          title: '',
          items: [{ title: 'Own role', company: 'Own Labs', where: '', start: '2020', end: '' }]
        },
        projects: { title: '', items: [{ title: 'Own project', role: '', description: 'Own words.', skills: [] }] },
        education: {
          title: '',
          items: [{ school: 'Own School', degree: '', start: '', end: '2019' }],
          certifications: []
        }
      }
    };
    const parsed = PortfolioConfig.parse(c);
    const files = profileReadme(parsed);
    const md = files[0]!.content;
    expect(md).toContain('# Hassaan README');
    expect(md).toContain('A bio for **GitHub** only.');
    expect(md).toContain('https://example.com/blog');
    expect(md).not.toContain('- Portfolio:');
    expect(card(files, 'header-light')).toContain('Only in the README');
    expect(card(files, 'skills-light')).toContain('Own skill');
    expect(card(files, 'skills-light')).not.toContain('Skill number 0');
    expect(card(files, 'stats-light')).toContain('Own number');
    expect(card(files, 'experience-light')).toContain('>2020 – Present</text>');
    expect(card(files, 'projects-light')).toContain('Own project');
    expect(card(files, 'education-light')).toContain('Own School');
    expect(parsed.sections).toEqual(before);
    expect(parsed.profile.name).toBe(demoConfig.profile.name);
  });

  it('copies the page into a valid readme.own for every card, and the copy draws the same files', () => {
    for (const config of [full(), PortfolioConfig.parse(demoConfig)]) {
      const own = Object.fromEntries(README_CARDS.map((c) => [c, readmeFromPage(config, c)]));
      const copied = PortfolioConfig.parse({ ...config, readme: { blocks: readmeBlocks(config), own } });
      expect(profileReadme(copied)).toEqual(profileReadme(config));
    }
  });

  it("keeps an own card when its page section is off, and escapes the person's own text", () => {
    const c = full();
    c.sections = c.sections.filter((s) => s.kind !== 'skills');
    c.profile.name = '<b>&"</b>';
    c.readme = { blocks: readmeBlocks(c), own: { skills: { title: '<x>', skills: ['a & b', '<script>'] } } };
    const parsed = PortfolioConfig.parse(c);
    expect(readmeParts(parsed).find((p) => p.card === 'skills')).toMatchObject({ empty: false });
    const files = profileReadme(parsed);
    files.slice(1).forEach((f) => checkSafe(f.content));
    expect(card(files, 'skills-light')).toContain('a &amp; b');
  });

  it('refuses own text over its limits and links that are not https or mailto', () => {
    const bad = (own: unknown) => !PortfolioConfig.safeParse({ ...demoConfig, readme: { blocks: [], own } }).success;
    expect(bad({ bio: { bio: Array(11).fill('x') } })).toBe(true);
    expect(bad({ header: { name: '', headline: '' } })).toBe(true);
    expect(bad({ links: { links: [{ label: 'X', handle: '', href: 'javascript:alert(1)' }] } })).toBe(true);
    expect(bad({ stats: { title: '', items: [{ label: 'n', number: -1 }] } })).toBe(true);
    expect(bad({ links: { links: [{ label: 'X', handle: '', href: 'https://example.com' }] } })).toBe(false);
    // tel: and anchors pass the schema but a README cannot carry them: they are left out when drawn.
    const c = full();
    c.readme = {
      blocks: readmeBlocks(c),
      own: {
        links: {
          links: [
            { label: 'Phone', handle: 'call', href: 'tel:+10000000' },
            { label: 'Top', handle: 'top', href: '#projects' }
          ]
        },
        projects: {
          title: '',
          items: [{ title: 'Anchor project', role: '', description: '', skills: [], link: '#projects' }]
        }
      }
    };
    const all = profileReadme(PortfolioConfig.parse(c))
      .map((f) => f.content)
      .join(' ');
    expect(all).not.toMatch(/tel:|#projects|Phone/);
  });

  it('wears its own design with readme.look, as the site would in that look, and the site keeps its own', () => {
    const site = looked({ colors: { title: '#d62828' }, motion: 'subtle' });
    const own = {
      theme: 'terminal',
      palette: themes.terminal!.palettes[1]!.id,
      mode: 'dark',
      radius: 'sharp',
      motion: 'none'
    } as const;
    const c = PortfolioConfig.parse({ ...site, readme: { blocks: readmeBlocks(site), look: own } });
    // The same cards as a site in that look, without the site's part colours.
    const asSite = structuredClone(site);
    delete asSite.look.colors;
    asSite.look = { ...asSite.look, ...own };
    expect(profileReadme(c)).toEqual(profileReadme(asSite));
    expect(profileReadme(c)).not.toEqual(profileReadme(site));
    expect(readmeLooked(c).look.colors).toBeUndefined();
    expect(c.look).toEqual(site.look);
    // Without readme.look the cards follow the site.
    expect(readmeLooked(site)).toBe(site);
  });

  it('leaves out the accent bar on the header card with readme.bar false', () => {
    for (const theme of ['classic', 'forge'] as const) {
      const c = looked({ theme });
      // Classic draws a tall bar left of the name, Forge a short line under it.
      const bars = (x: PortfolioConfig) =>
        card(profileReadme(x), 'header-light').match(/height="84" rx="3"|width="48" height="3"/g)?.length ?? 0;
      const without = PortfolioConfig.parse({ ...c, readme: { blocks: readmeBlocks(c), bar: false } });
      expect(card(profileReadme(without), 'header-light')).not.toEqual(card(profileReadme(c), 'header-light'));
      expect(bars(without)).toBeLessThan(bars(c));
    }
  });

  it('has no name line unless readme.name is true: the header card shows the name', () => {
    const c = full();
    const md = profileReadme(c)[0]!.content;
    expect(md).not.toMatch(/^# /m);
    expect(md.startsWith('<a href=')).toBe(true);
    c.readme = { blocks: readmeBlocks(c), name: true };
    expect(profileReadme(PortfolioConfig.parse(c))[0]!.content.startsWith('# Hassaan\n\n<a href=')).toBe(true);
  });

  it("writes the person's own README.md as it is, with every card file it names, on or off", () => {
    const c = full();
    const blocks = readmeBlocks(c).map((b) => ({ ...b, on: b.type === 'card' && b.card === 'header' }));
    c.readme = {
      blocks,
      markdown: '# Mine\n\n<img src="cards/skills-light.svg">\n\nNo cards/nope-light.svg here.   \n\n'
    };
    const files = profileReadme(PortfolioConfig.parse(c));
    expect(files[0]).toEqual({
      path: 'README.md',
      content: '# Mine\n\n<img src="cards/skills-light.svg">\n\nNo cards/nope-light.svg here.\n'
    });
    expect(paths(files.slice(1))).toEqual(both('skills'));
    c.readme.markdown = '';
    expect(profileReadme(PortfolioConfig.parse(c))).toEqual([{ path: 'README.md', content: '\n' }]);
  });

  it('uses demo data only', () => {
    const all = profileReadme(full())
      .map((f) => f.content)
      .join('\n');
    for (const m of all.matchAll(/[a-z0-9.-]+\.(com|org|net|io|dev)\b/gi))
      expect(m[0].toLowerCase(), m[0]).toMatch(/(^|\.)example\.com$|github\.com$|w3\.org$/);
  });
});
