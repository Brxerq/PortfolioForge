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
import { mosaic } from './projects-board';
import { fitChars, period, startsRtl } from './kit';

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

  it('draws no counts, index numbers or tilts', () => {
    for (const kind of TIER1) {
      const { section } = renderSection('studio', kind, 'classic');
      expect(section, kind).not.toMatch(/>0\d</);
      expect(section, kind).not.toContain('--st-tilt');
    }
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

  it('shows the marquee only when themeOptions.studio.marquee is on (off by default)', () => {
    expect(renderSection('studio', 'skills', 'classic').section).not.toContain('st-marquee');
    const on = { ...visitorConfig(demoConfig, themes.studio!) };
    on.look = { ...on.look, themeOptions: { studio: { marquee: true } } };
    on.sections = [{ id: 'x', kind: 'skills', variant: 'classic', enabled: true, content: demoContent('skills') }];
    expect(renderToStaticMarkup(createElement(Page, { config: on, registry }))).toContain('st-marquee');
  });
});

describe('the projects mosaic', () => {
  const cells = (s: (string | undefined)[]) =>
    s.reduce((n, x) => n + (x === 'big' || x === 'full' ? 4 : x === 'wide' ? 2 : 1), 0);
  it('sets the first own project 2x2 and widens the last tiles, own ones first, to close the last row', () => {
    expect(mosaic(6, 2)).toEqual(['big', undefined, undefined, undefined, undefined, 'wide', undefined, undefined]);
    expect(mosaic(3, 3)).toEqual(['big', 'wide', 'wide', undefined, undefined, 'wide']);
    expect(mosaic(1, 0)).toEqual(['full']);
    expect(mosaic(2, 0)).toEqual(['wide', 'wide']);
  });
  it('never leaves a hole in the last row', () => {
    for (let own = 0; own <= 12; own++)
      for (let clients = 0; clients <= 6; clients++)
        expect(cells(mosaic(own, clients)) % 4, `${own} + ${clients}`).toBe(0);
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
