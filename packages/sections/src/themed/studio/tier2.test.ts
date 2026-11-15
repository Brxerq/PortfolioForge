import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { Page, visitorConfig } from '@portfolioforge/engine';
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

describe('Studio Tier 2 layouts', () => {
  it('maps every Tier 2 kind, none with a Classic component', () => {
    expect(Object.keys(tier2).sort()).toEqual([...KINDS].sort());
    for (const kind of KINDS)
      for (const layout of Object.values(tier2[kind]!))
        expect(Object.values(registry[kind]!.variants).map((v) => v.Component)).not.toContain(layout.Component);
  });

  it.each(KINDS)('%s keeps the edit hooks', (kind) => {
    for (const variant of Object.keys(tier2[kind]!)) expectEditHooks('studio', kind, variant);
  });

  it.each(['carousel', 'masonry'] as const)('gallery %s keeps the edit hooks', (layout) => {
    expectEditHooks('studio', 'gallery', 'classic', { ...(demoContent('gallery') as object), layout });
  });

  // The page in Arabic: every Tier 2 kind draws, under dir="rtl", with its words in Arabic.
  it('draws every kind in a right-to-left page', () => {
    const base = visitorConfig(demoConfig, themes.studio!);
    const config: PortfolioConfig = {
      ...base,
      site: { ...base.site, language: 'ar' },
      sections: KINDS.map((kind) => ({ id: kind, kind, variant: 'classic', enabled: true, content: demoContent(kind) }))
    };
    const page = renderToStaticMarkup(createElement(Page, { config, registry }));
    for (const kind of KINDS) expect(page, kind).toContain(`id="${kind}-title"`);
    // Words, dates and the shared section text come in Arabic, none of the English ones.
    expect(page).toContain('التفاصيل');
    expect(page).toContain('تطبيق');
    expect(page).toContain(
      new Intl.DateTimeFormat('ar', { month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2026, 2, 1)))
    );
    for (const english of ['Details', '>App<', 'Mar<', 'Based in', 'Source:', 'Show more'])
      expect(page).not.toContain(english);
  });

  // Mirroring comes from logical properties and --sb-dir, so the CSS names no physical side.
  it('its CSS uses logical properties only', () => {
    const css = readFileSync(new URL('../../../../themes/src/studio/tier2.css', import.meta.url), 'utf8').replace(
      /\/\*[\s\S]*?\*\//g,
      ''
    );
    expect(css).not.toMatch(
      /(^|[\s;{-])(left|right)\s*:|(margin|padding|border)-(left|right)|text-align:\s*(left|right)/m
    );
  });
});
