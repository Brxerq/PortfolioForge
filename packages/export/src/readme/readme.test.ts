import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { PortfolioConfig, type SectionInstance } from '@portfolioforge/schema';
import { contrast, themes } from '@portfolioforge/themes';
import { cardPalette, TEXT_ON } from './cards';
import { profileReadme } from './index';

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
      const [, name, attrs] = /^([a-z]+)((?: [a-zA-Z:-]+="[^"<]*")*) ?\/?$/.exec(tag) ?? [];
      expect(name, `bad tag <${tag}>`).toBeTruthy();
      for (const amp of attrs!.matchAll(/&/g)) expect(attrs!.slice(amp.index)).toMatch(/^&(amp|lt|gt|quot|apos);/);
      const names = [...attrs!.matchAll(/ ([a-zA-Z:-]+)=/g)].map((m) => m[1]);
      expect(new Set(names).size, `attribute twice in <${tag}>`).toBe(names.length);
      if (!open.length) roots++;
      if (!selfClosing) open.push(name!);
    }
    i = gt + 1;
  }
  expect(open).toEqual([]);
  expect(roots).toBe(1);
}

/** No script, no event attribute, no foreign content, nothing loaded from elsewhere. */
function checkSafe(svg: string) {
  checkXml(svg);
  expect(svg).not.toMatch(/<script/i);
  expect(svg).not.toMatch(/\son[a-z]+\s*=/i);
  expect(svg).not.toMatch(/foreignObject/i);
  expect(svg).not.toMatch(/href/i);
  expect(svg).not.toMatch(/url\(|@import/i);
  // The namespace is the only address in the file.
  expect(svg.replace('xmlns="http://www.w3.org/2000/svg"', '')).not.toMatch(/https?:/i);
}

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
    })
  ];
  return PortfolioConfig.parse(c);
}

const paths = (files: { path: string }[]) => files.map((f) => f.path);

describe('profileReadme', () => {
  it('gives README.md first, then the cards in order', () => {
    expect(paths(profileReadme(full()))).toEqual([
      'README.md',
      'cards/header.svg',
      'cards/skills.svg',
      'cards/stats.svg',
      'cards/projects.svg'
    ]);
  });

  it('gives the same files for the same config', () => {
    const config = full();
    expect(profileReadme(config)).toEqual(profileReadme(config));
    expect(profileReadme(structuredClone(config))).toEqual(profileReadme(config));
  });

  it('refers to every card it writes, and to no other', () => {
    const [readme, ...cards] = profileReadme(full());
    const refs = [...readme!.content.matchAll(/\]\((cards\/[a-z]+\.svg)\)/g)].map((m) => m[1]);
    expect(refs).toEqual(paths(cards));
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
    expect(readme).not.toMatch(/<img/);
    expect(readme).toContain('&lt;img src=x onerror=alert\\(1\\)&gt;');
  });

  it('escapes a nasty name in the README and in every card', () => {
    const c = full();
    c.profile.name = 'Hassaan <script>&"\'\u0001\n# [x](javascript:1)';
    c.profile.headline = '<b>Full-stack</b> & "more"';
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
    const [, , , stats, projects] = profileReadme(c);
    expect(stats!.content).toContain('>1000000000thousand</text>');
    expect(projects!.content).toContain('<tspan dx="8" font-size="13" class="mu"');
    expect(projects!.content).toContain('>· Lead developer at Acme Labs</tspan>');
  });

  it('gives fewer cards, not broken ones, when sections are off or empty', () => {
    const c = full();
    c.sections[0]!.enabled = false;
    c.sections[1]!.content = { items: [] };
    c.sections[2]!.content = { nonsense: true };
    const files = profileReadme(c);
    expect(paths(files)).toEqual(['README.md', 'cards/header.svg']);
    files.slice(1).forEach((f) => checkSafe(f.content));
    c.sections = [];
    c.profile.headline = '';
    c.profile.bio = [];
    c.profile.socials = [];
    delete c.site.url;
    const bare = profileReadme(c);
    expect(paths(bare)).toEqual(['README.md', 'cards/header.svg']);
    expect(bare[0]!.content).toBe('# Hassaan\n\n![Hassaan](cards/header.svg)\n');
    checkSafe(bare[1]!.content);
  });

  it('cuts long text and caps rows, so it fits', () => {
    const c = full();
    c.profile.name = 'H'.repeat(80);
    const [, header, skills, , projects] = profileReadme(c);
    expect(header!.content).toContain('…');
    expect(skills!.content).toMatch(/\+\d+ more/);
    expect(projects!.content).toContain('+2 more');
    expect(projects!.content.match(/Demo project \d<\/tspan>/g)).toHaveLength(6);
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
        expect(files[0]!.content.includes('prefers-color-scheme')).toBe(mode === 'system');
      }
      const palette = cardPalette({ ...c, look });
      for (const tokens of [palette.light, palette.dark])
        for (const [text, on] of Object.entries(TEXT_ON)) {
          const ink = tokens[({ fg: 'fg', mu: 'fg-muted', ln: 'link' } as const)[text as keyof typeof TEXT_ON]];
          for (const bg of on)
            expect(contrast(ink, tokens[bg]), `${look.theme} ${text} on ${bg}`).toBeGreaterThanOrEqual(4.5);
        }
    }
  });

  it('uses demo data only', () => {
    const all = profileReadme(full())
      .map((f) => f.content)
      .join('\n');
    for (const m of all.matchAll(/[a-z0-9.-]+\.(com|org|net|io|dev)\b/gi))
      expect(m[0].toLowerCase(), m[0]).toMatch(/(^|\.)example\.com$|github\.com$|w3\.org$/);
  });
});
