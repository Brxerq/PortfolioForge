import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { Page, stringsFor, visitorConfig } from '@portfolioforge/engine';
import type { PortfolioConfig, SectionKind } from '@portfolioforge/schema';
import { themes } from '@portfolioforge/themes';
import { registry } from '../../index';
import { demoContent, expectEditHooks } from '../testing';
import { tier2 } from './tier2';

const KINDS: SectionKind[] = [
  'activity',
  'testimonials',
  'clients',
  'open-source',
  'showcase',
  'writing',
  'services',
  'certificates',
  'custom',
  'gallery'
];

/** The page in Paper with one section of `kind` (id `x`), in `language`. */
function page(kind: SectionKind, language: string, content: unknown = demoContent(kind)) {
  const base = visitorConfig(demoConfig, themes.paper!);
  const config: PortfolioConfig = {
    ...base,
    site: { ...base.site, language },
    sections: [{ id: 'x', kind, variant: 'classic', enabled: true, content }]
  };
  return renderToStaticMarkup(createElement(Page, { config, registry }));
}

describe('Paper Tier 2 layouts', () => {
  it('maps every Tier 2 kind, each with its own component', () => {
    expect(Object.keys(tier2).sort()).toEqual([...KINDS].sort());
    for (const kind of KINDS) {
      const own = tier2[kind]!.classic!.Component;
      expect(own, kind).not.toBe(registry[kind]!.variants.classic!.Component);
    }
  });

  it.each(KINDS)('%s keeps the edit hooks', (kind) => expectEditHooks('paper', kind, 'classic'));

  it('links the heading to its own section', () => {
    expect(page('services', 'en')).toMatch(/id="x-title"[^>]*><a href="#x"/);
  });

  it.each(KINDS)('%s draws right to left in Arabic, with its own words', (kind) => {
    const html = page(kind, 'ar');
    expect(html).toContain('<section id="x"');
    // The heading is the kind's Arabic name, and every item of the content is drawn.
    expect(html).toMatch(new RegExp(`>${stringsFor('ar').sections[kind]}</(a|h2)>`));
    const items = (demoContent(kind) as { items?: unknown[]; places?: unknown[] }).items;
    const places = (demoContent(kind) as { places?: unknown[] }).places;
    const count = kind === 'showcase' ? Math.min(3, items!.length) : (items ?? places ?? []).length;
    expect(new Set(html.match(/data-pf-item="\d+"/g) ?? []).size).toBe(count);
    // Physical left and right never set the layout: the CSS uses logical properties.
    expect(html).not.toMatch(/class="[^"]*\b(ml|mr|pl|pr|left|right)-/);
  });

  it('shows Arabic words in Arabic', () => {
    expect(page('certificates', 'ar')).toContain('الجهة المانحة');
    expect(page('gallery', 'ar', { ...demoContent('gallery'), layout: 'carousel' })).toContain('اللوحة 1 من 3');
  });

  it('draws the almanac months and the atlas pins', () => {
    expect(page('activity', 'en').match(/class="p2-month"/g)?.length).toBeGreaterThanOrEqual(12);
    const atlas = page('clients', 'en');
    expect(atlas.match(/class="p2-map-pin"/g)?.length).toBe(
      (demoContent('clients') as { places: unknown[] }).places.length
    );
  });

  it('leads writing with the newest post', () => {
    const html = page('writing', 'en');
    const lead = html.indexOf('p2-lead');
    expect(html.indexOf('What a design system costs', lead)).toBeGreaterThan(lead);
    expect(html.indexOf('Faster pages')).toBeGreaterThan(html.indexOf('What a design system costs'));
  });
});
