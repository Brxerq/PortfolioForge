import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { Page, visitorConfig } from '@portfolioforge/engine';
import type { PortfolioConfig, SectionKind } from '@portfolioforge/schema';
import { themes } from '@portfolioforge/themes';
import { registry } from '../../index';
import { demoContent, expectEditHooks, renderSection } from '../testing';
import { barHeight } from './activity';
import { studio } from './index';
import { SHOWN, folded } from './projects-board';
import { countOf, firstSentence, fitChars, host, period, sectionNumber, shelfHost, startsRtl } from './kit';

const TIER1: SectionKind[] = [
  'hero',
  'about',
  'experience',
  'projects',
  'skills',
  'education',
  'socials',
  'contact',
  'stats'
];

describe('Studio Tier 1 layouts', () => {
  it.each(TIER1)('%s is mapped for every variant and keeps the edit hooks', (kind) => {
    expect(Object.keys(studio[kind] ?? {}).sort()).toEqual(Object.keys(registry[kind]!.variants).sort());
    for (const variant of Object.keys(registry[kind]!.variants)) expectEditHooks('studio', kind, variant);
  });

  it('draws every section as a field, its heading set large', () => {
    for (const kind of ['experience', 'projects', 'skills', 'education', 'stats'] as const) {
      const { section } = renderSection('studio', kind, 'classic');
      expect(section, kind).toContain('class="st-board');
      expect(section, kind).toMatch(/<h2 id="x-title" data-st-head="" data-slot="panel-title"/);
    }
  });

  it('draws each hero variant as its own arrangement', () => {
    const arrangements = Object.keys(registry.hero!.variants).map(
      (variant) => /data-hero="([a-z]+)"/.exec(renderSection('studio', 'hero', variant).section)?.[1]
    );
    expect(new Set(arrangements).size).toBe(arrangements.length);
    expect(new Set(Object.values(studio.hero!).map((l) => l.label)).size).toBe(arrangements.length);
  });

  it('puts the game first in the hero, over the full field', () => {
    for (const variant of Object.keys(registry.hero!.variants)) {
      const { section } = renderSection('studio', 'hero', variant, { ...demoContent('hero'), game: 'pairs' });
      expect(section.indexOf('class="st-game"'), variant).toBeLessThan(section.indexOf('<h1'));
    }
  });

  it('numbers each titled section 01, 02 … on a tile of inks 1 to 5, and draws no tilts', () => {
    for (const kind of TIER1) {
      const { section } = renderSection('studio', kind, 'classic');
      expect(section, kind).not.toContain('--st-tilt');
      // One section on the page: a titled one is 01, the hero and the untitled kinds have no number.
      if (['hero', 'about', 'socials'].includes(kind)) expect(section, kind).not.toContain('st-num');
      else expect(section, kind).toMatch(/<span class="st-num" data-tile="1" aria-hidden="true">01<\/span>/);
    }
    const sections = ['hero', 'a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({
      id,
      kind: id === 'hero' ? 'hero' : 'skills',
      content: {}
    }));
    expect(sectionNumber({ headingId: 'f-title', sections } as never)).toBe(6);
    expect(sectionNumber({ headingId: 'gone-title', sections } as never)).toBe(0);
  });
});

describe('the field kit', () => {
  it('fits the name to the longest word past 12 letters, else to the whole name', () => {
    expect(fitChars('Hassaan')).toBe(7);
    expect(fitChars('Maximilian Oberhauser')).toBe(10);
    expect(fitChars('Ana Lu')).toBe(6);
  });
  it('counts M and W wider, never a word under its letter count', () => {
    expect(fitChars('Wemmwood')).toBeGreaterThan(9);
    expect(fitChars('Emma Mwangi')).toBeGreaterThan(11);
    expect(fitChars('Lilli')).toBe(5);
  });

  it('tells a quote that starts in a right-to-left script from one that does not', () => {
    expect(startsRtl('«عمل رائع» – 2024')).toBe(true);
    expect(startsRtl('"Great work", شكرا')).toBe(false);
    expect(startsRtl('2024')).toBe(false);
  });
  it('writes content dates in the page language and leaves free text as it is', () => {
    expect(period('03.2023', 'en')).toBe('Mar 2023');
    expect(period('2017', 'en')).toBe('2017');
    expect(period('03.2023', 'de')).toBe('März 2023');
    expect(period('Spring term', 'en')).toBe('Spring term');
  });

  it('counts with a unit, one and more, in the page language', () => {
    const units = { one: '{count} role', other: '{count} roles', language: 'en' };
    expect(countOf(1, units)).toBe('1 role');
    expect(countOf(7, units)).toBe('7 roles');
    expect(countOf(0, units)).toBeUndefined();
    expect(renderSection('studio', 'testimonials', 'classic').section).toMatch(/st-count[^>]*>\d+ clients?</);
  });

  it('shows the marquee only when themeOptions.studio.marquee is on; a switch to Studio turns it on', () => {
    const page = (marquee?: boolean) => {
      const c = { ...visitorConfig(demoConfig, themes.studio!) };
      if (marquee !== undefined) c.look = { ...c.look, themeOptions: { studio: { marquee } } };
      c.sections = [{ id: 'x', kind: 'hero', variant: 'classic', enabled: true, content: demoContent('hero') }];
      return renderToStaticMarkup(createElement(Page, { config: c, registry }));
    };
    expect(page()).toContain('st-marquee');
    expect(page(false)).not.toContain('st-marquee');
    expect(page(true)).toContain('st-marquee');
  });
});

describe('the projects mosaic', () => {
  const list = (own: number, clients: number) =>
    [...Array(own)]
      .map((_, i) => ({ id: `o${i}`, project: { client: false } }))
      .concat([...Array(clients)].map((_, i) => ({ id: `c${i}`, project: { client: true } })));
  it('shows the lead and two rows of three, client work kept in view', () => {
    expect(SHOWN).toBe(7);
    expect(folded(list(6, 2)).map((e) => e.id)).toEqual(['o0', 'o1', 'o2', 'o3', 'o4', 'c0', 'c1']);
    expect(folded(list(13, 0))).toHaveLength(7);
    expect(folded(list(1, 9)).map((e) => e.id)).toEqual(['o0', 'c0', 'c1', 'c2', 'c3', 'c4', 'c5']);
    expect(folded(list(3, 1))).toHaveLength(4);
  });
  it('folds past seven with "Show all", its total, aria-expanded and aria-controls; none at seven', () => {
    const items = (n: number) =>
      [...Array(n)].map((_, i) => ({ ...demoContent('projects').items[0]!, id: `p${i}`, client: false }));
    const many = renderSection('studio', 'projects', 'classic', {
      ...demoContent('projects'),
      items: items(13)
    }).section;
    expect(many).toMatch(/aria-expanded="false" aria-controls="x-list"[^>]*>Show all 13 sites</);
    expect(many).toContain('id="x-list"');
    expect(many.match(/data-pf-item=/g)).toHaveLength(7);
    const seven = renderSection('studio', 'projects', 'classic', {
      ...demoContent('projects'),
      items: items(7)
    }).section;
    expect(seven).not.toContain('aria-expanded');
  });
});

describe('the lab and the site tiles', () => {
  it('reads the host and the first sentence', () => {
    expect(host('https://www.example.com/a/b')).toBe('example.com');
    expect(host('#projects')).toBe('');
    expect(firstSentence('Does one thing. Then more.')).toBe('Does one thing.');
    expect(firstSentence('No stop at all')).toBe('No stop at all');
    expect(shelfHost(['https://github.com/a', 'https://github.com/b', 'https://example.com'])).toBe('github.com');
    expect(shelfHost(['https://a.example.com', 'https://b.example.com'])).toBeUndefined();
  });
});

describe('Studio right to left', () => {
  it.each(TIER1)('%s draws in Arabic with the page set to rtl', (kind) => {
    const base = visitorConfig(demoConfig, themes.studio!);
    const config: PortfolioConfig = {
      ...base,
      site: { ...base.site, language: 'ar' },
      sections: [{ id: 'x', kind, variant: 'classic', enabled: true, content: demoContent(kind) }]
    };
    const html = renderToStaticMarkup(createElement(Page, { config, registry }));
    expect(html).toContain('id="x-title"');
    // The section's own words (heading, labels, alt text) come in Arabic: <html dir> is the site layout's.
    expect(html.slice(html.indexOf('<section'), html.lastIndexOf('</section>'))).toMatch(/[؀-ۿ]/);
    // The section's own words are on the page, not just an empty band.
    const words = JSON.stringify(demoContent(kind)).match(
      /"(?:company|title|school|label|text|name)":"([^"&<>']{4,})"/
    )?.[1];
    expect(html).toContain(words ?? base.profile.name);
    // Mirroring is the stylesheet's (logical properties, --pf-x); no layout sets a physical side inline.
    expect(html).not.toMatch(/style="[^"]*(margin|padding|left|right)[-:]/);
  });
});

// Wave 3: the twelve months were close in total, so a scale from 0 drew them all in one or two shades.
describe('Studio activity', () => {
  it('stretches the months from the quietest (0.15, never an empty bar) to the busiest (1)', () => {
    const { section } = renderSection('studio', 'activity', 'classic');
    const shades = [...section.matchAll(/--st-h:([\d.]+)/g)].map((m) => Number(m[1]));
    expect(shades).toHaveLength(12);
    expect(Math.min(...shades)).toBe(0.15);
    expect(Math.max(...shades)).toBe(1);
  });

  it('draws twelve equal months full, and a month with no activity empty', () => {
    expect(barHeight(5, 5, 5)).toBe(1);
    expect(barHeight(0, 0, 0)).toBe(0);
    expect(barHeight(0, 0, 9)).toBe(0);
  });
});
