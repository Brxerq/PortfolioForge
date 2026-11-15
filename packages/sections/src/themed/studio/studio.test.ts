import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { Page, visitorConfig } from '@portfolioforge/engine';
import type { Look, PortfolioConfig, SectionKind } from '@portfolioforge/schema';
import { themes } from '@portfolioforge/themes';
import { registry } from '../../index';
import { demoContent, expectEditHooks, renderSection } from '../testing';
import { studio } from './index';
import { period, tones } from './kit';
import { step, uses } from './skills';
import { sizes } from './stats';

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

  it('draws every section as a band of tiles, its heading a tile of its own', () => {
    for (const kind of ['experience', 'projects', 'skills', 'education', 'stats'] as const) {
      const { section } = renderSection('studio', kind, 'classic');
      expect(section, kind).toContain('class="st-board"');
      expect(section, kind).toMatch(/<h2 id="x-title" data-tile="h" data-st-head=""/);
    }
  });

  it('draws each hero variant as its own arrangement', () => {
    const arrangements = Object.keys(registry.hero!.variants).map(
      (variant) => /data-hero="([a-z]+)"/.exec(renderSection('studio', 'hero', variant).section)?.[1]
    );
    expect(new Set(arrangements).size).toBe(arrangements.length);
    expect(new Set(Object.values(studio.hero!).map((l) => l.label)).size).toBe(arrangements.length);
  });

  it('puts the game first in the hero, over the full board', () => {
    const { section } = renderSection('studio', 'hero', 'classic', { ...demoContent('hero'), game: 'pairs' });
    expect(section.indexOf('data-tile="f"')).toBeLessThan(section.indexOf('<h1'));
  });
});

describe('the board kit', () => {
  const look = (tiles?: 'three' | 'six') => ({ themeOptions: tiles ? { studio: { tiles } } : undefined }) as Look;
  it('cycles through the tile colours themeOptions.studio.tiles picks (four by default)', () => {
    expect([0, 1, 2, 3, 4].map(tones(look()))).toEqual([1, 2, 3, 4, 1]);
    expect([0, 1, 2, 3].map(tones(look('three')))).toEqual([1, 2, 3, 1]);
    expect([4, 5, 6].map(tones(look('six')))).toEqual([5, 6, 1]);
  });

  it('writes content dates in the page language and leaves free text as it is', () => {
    expect(period('03.2023', 'en')).toBe('Mar 2023');
    expect(period('2017', 'en')).toBe('2017');
    expect(period('03.2023', 'de')).toBe('März 2023');
    expect(period('Spring term', 'en')).toBe('Spring term');
  });

  it('sizes stats by rank: the largest wide, two medium, the rest small', () => {
    expect(sizes([8, 40, 25, 90, 3])).toEqual(['s', 'm', 'm', 'w', 's']);
  });

  it('counts a skill once per position or project that names it, in any case', () => {
    const count = uses([
      {
        id: 'e',
        kind: 'experience',
        content: { items: [{ positions: [{ skills: ['React', 'react'] }, { skills: ['Go'] }] }] }
      },
      { id: 'p', kind: 'projects', content: { items: [{ skills: ['REACT'] }] } },
      { id: 's', kind: 'skills', content: { items: [{ name: 'React' }] } }
    ]);
    expect(count.get('react')).toBe(2);
    expect(count.get('go')).toBe(1);
    expect([step(0, 2), step(1, 2), step(2, 2)]).toEqual([1, 2, 3]);
  });

  it('leaves out the marquee when themeOptions.studio.marquee is off', () => {
    const on = renderSection('studio', 'skills', 'classic').section;
    expect(on).toContain('st-marquee');
    const off = { ...visitorConfig(demoConfig, themes.studio!) };
    off.look = { ...off.look, themeOptions: { studio: { marquee: false } } };
    off.sections = [{ id: 'x', kind: 'skills', variant: 'classic', enabled: true, content: demoContent('skills') }];
    expect(renderToStaticMarkup(createElement(Page, { config: off, registry }))).not.toContain('st-marquee');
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
