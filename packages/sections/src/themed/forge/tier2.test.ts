import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { Page, htmlAttributes, visitorConfig } from '@portfolioforge/engine';
import type { PortfolioConfig, SectionKind } from '@portfolioforge/schema';
import { themes } from '@portfolioforge/themes';
import { words } from '@portfolioforge/themes/words/forge';
import { registry } from '../../index';
import { demoContent, expectEditHooks } from '../testing';
import { tier2 } from './tier2';
import type { TestimonialsContent } from '../../testimonials/schema';
import { stepFor } from './gallery-stage';
import { QuoteStage } from './testimonials-stage';
import { longDate } from './writing';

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
const here = import.meta.dirname;
const css = readFileSync(join(here, '../../../../themes/src/forge/tier2.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

/** Splits a selector list on its top-level commas (not the ones inside `:is(...)`). */
const selectors = (list: string) => {
  const out: string[] = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < list.length; i++) {
    if (list[i] === '(') depth++;
    else if (list[i] === ')') depth--;
    else if (list[i] === ',' && depth === 0) {
      out.push(list.slice(from, i));
      from = i + 1;
    }
  }
  return [...out, list.slice(from)].map((s) => s.trim());
};

describe('Midnight Tier 2 layouts', () => {
  it('maps every Tier 2 kind with its own component, never a Classic one', () => {
    expect(Object.keys(tier2).sort()).toEqual([...KINDS].sort());
    for (const kind of KINDS) {
      const own = Object.values(tier2[kind]!);
      const classic = Object.values(registry[kind]!.variants).map((v) => v.Component);
      for (const layout of own) expect(classic, kind).not.toContain(layout.Component);
    }
  });

  it.each(KINDS)('%s keeps the edit hooks', (kind) => expectEditHooks('forge', kind));

  it.each(['masonry', 'carousel'] as const)('gallery %s keeps the edit hooks', (layout) =>
    expectEditHooks('forge', 'gallery', 'classic', { ...registry.gallery!.defaults, layout })
  );

  it('draws every Tier 2 kind in Arabic, right to left', () => {
    const base = visitorConfig(demoConfig, themes.forge!);
    const config: PortfolioConfig = {
      ...base,
      site: { ...base.site, language: 'ar' },
      sections: KINDS.map((kind) => ({ id: kind, kind, variant: 'classic', enabled: true, content: demoContent(kind) }))
    };
    const page = renderToStaticMarkup(createElement(Page, { config, registry }));
    for (const kind of KINDS)
      expect(page, kind).toContain(
        `data-fg="${kind === 'gallery' ? 'gallery-grid' : kind === 'blog' ? 'writing' : kind}"`
      );
    // Real Arabic content: the showcase kinds, a section name and a post date from the page's language.
    expect(htmlAttributes(config)).toMatchObject({ lang: 'ar', dir: 'rtl' });
    expect(page).toContain(words.ar.kindApp);
    expect(page).toContain('الخدمات');
    expect(page).toContain(longDate('2026-03-14', 'ar'));
    expect(page).not.toMatch(/>Services<|>Demo app</);
  });

  it('writes post dates in the page language', () => {
    expect(longDate('2026-03-14', 'en')).toBe('March 14, 2026');
    expect(longDate('2025-11', 'de')).toBe('November 2025');
    expect(longDate('2025-11', 'ar')).not.toMatch(/November|2025-11/);
  });

  it('moves the carousel the other way on a right-to-left page', () => {
    expect([stepFor('ArrowRight', false), stepFor('ArrowLeft', false)]).toEqual([1, -1]);
    expect([stepFor('ArrowRight', true), stepFor('ArrowLeft', true)]).toEqual([-1, 1]);
    expect(stepFor('Enter', false)).toBeUndefined();
  });

  it('gives the turning quotes a visible pause in the page words', () => {
    const quotes = demoContent('testimonials') as TestimonialsContent;
    const hold = { pause: 'إيقاف مؤقت', resume: 'متابعة' };
    const html = renderToStaticMarkup(
      createElement(QuoteStage, { ...quotes, id: 't', title: 'T', whoSaidIt: 'W', hold })
    );
    expect(quotes.items.length).toBeGreaterThan(1);
    expect(html).toMatch(/<button type="button" class="fg-hold" aria-pressed="false">.*إيقاف مؤقت<\/button>/);
    expect(html).toContain('class="fg-timer"');
  });

  it('scopes every rule of tier2.css to Midnight', () => {
    const preludes = [...css.matchAll(/([^{};]+)\{/g)].map((m) => m[1]!.trim());
    const rules = preludes.filter((p) => !p.startsWith('@') && !/^(from|to|\d+%)$/.test(p));
    expect(rules.length).toBeGreaterThan(20);
    for (const rule of rules)
      for (const sel of selectors(rule)) expect(sel, rule).toMatch(/^html\[data-theme='forge'\]/);
  });

  // Right to left mirrors by itself: no physical inline sides (transform-origin has its own rtl rule).
  it('uses logical properties only', () => {
    expect(css).not.toMatch(/\b(margin|padding|border)-(left|right)\b|\b(left|right)\s*:|text-align:\s*(left|right)/);
    for (const file of readdirSync(here).filter((f) => f.endsWith('.tsx')))
      expect(readFileSync(join(here, file), 'utf8'), file).not.toMatch(
        /\b(ml|mr|pl|pr|left|right|text-left|text-right|border-l|border-r)-/
      );
  });
});
