import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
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
  'gallery',
  'highlights',
  'blog'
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
  });

  it('lays out with logical properties only, so right to left mirrors it', () => {
    const css = readFileSync(fileURLToPath(new URL('../../../../themes/src/paper/tier2.css', import.meta.url)), 'utf8');
    expect(css).not.toMatch(/\b(margin|padding|border)-(left|right)\b/);
    expect(css).not.toMatch(/(^|[\s;{])(left|right)\s*:/m);
    expect(css).not.toMatch(/text-align:\s*(left|right)/);
  });

  it('lets text the person wrote take its own direction', () => {
    // A quote or summary in a Latin script on an Arabic page keeps its full stop at its own end.
    for (const kind of ['testimonials', 'writing', 'open-source', 'services', 'showcase', 'custom'] as const) {
      expect(page(kind, 'ar'), kind).toContain('dir="auto"');
    }
    expect(page('testimonials', 'ar')).toMatch(/<figcaption class="pp-label"><b><bdi>/);
  });

  it('keeps every carousel plate in the list, all shown in the static HTML (no JavaScript)', () => {
    const content = { ...(demoContent('gallery') as { items: unknown[] }), layout: 'carousel' };
    const html = page('gallery', 'en', content);
    const n = content.items.length;
    expect(html.match(/<li[^>]*data-pf-item="\d+"/g)?.length).toBe(n);
    expect(html).not.toMatch(/<li[^>]*hidden=""/);
    expect(html).toMatch(/<p aria-live="polite">[^<]+<\/p>/);
  });

  it('opens a new tab only for a web link in the showcase', () => {
    const base = demoContent('showcase') as { items: { href: string }[] };
    const html = page('showcase', 'en', { ...base, items: base.items.map((d) => ({ ...d, href: '#contact' })) });
    const section = html.slice(html.indexOf('<section id="x"'), html.indexOf('</section>'));
    expect(section).toContain('href="#contact"');
    expect(section).not.toContain('target="_blank"');
  });

  it('shows Arabic words in Arabic', () => {
    expect(page('certificates', 'ar')).toContain('الجهة المانحة');
    expect(page('gallery', 'ar', { ...demoContent('gallery'), layout: 'carousel' })).toContain('اللوحة 1 من 3');
  });

  it('writes each month’s count and each client place in words', () => {
    const activity = page('activity', 'en');
    expect(activity.match(/class="p2-month"/g)?.length).toBeGreaterThanOrEqual(12);
    expect(activity).toMatch(/class="pp-num">\d/);
    expect(page('clients', 'en').match(/<h3 class="pp-dateline">/g)?.length).toBe(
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
