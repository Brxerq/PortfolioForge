import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { Page, visitorConfig } from '@portfolioforge/engine';
import type { PortfolioConfig, SectionKind } from '@portfolioforge/schema';
import { themes } from '@portfolioforge/themes';
import { registry } from '../../index';
import { demoContent } from '../testing';
import { forge } from './index';
import { latin, skillUses } from './latin';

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

describe('Midnight Tier 1 layouts', () => {
  it.each(TIER1)('%s has its own layout for every variant', (kind) => {
    expect(Object.keys(forge[kind] ?? {}).sort()).toEqual(Object.keys(registry[kind]!.variants).sort());
  });

  // Right to left: the page in Arabic draws every layout with the Arabic words, and the theme CSS uses logical sides.
  it.each(TIER1)('%s draws in Arabic', (kind) => {
    const base = visitorConfig(demoConfig, themes.forge!);
    const config: PortfolioConfig = {
      ...base,
      site: { ...base.site, language: 'ar' },
      sections: [
        ...base.sections.filter((s) => s.kind !== kind),
        { id: 'x', kind, variant: 'classic', enabled: true, content: demoContent(kind) }
      ]
    };
    const page = renderToStaticMarkup(createElement(Page, { config, registry }));
    expect(page).toContain('<section id="x"');
    if (kind === 'projects') expect(page).toContain('المشروع التالي');
  });

  it('forge.css sets sides with logical properties only', () => {
    const css = readFileSync(new URL('../../../../themes/src/forge/forge.css', import.meta.url), 'utf8');
    expect(css).not.toMatch(/(margin|padding|border)-(left|right)\b|[\s{;](left|right):/);
  });
});

describe('skill strength', () => {
  it('counts the positions and projects that name a skill, without case', () => {
    const uses = skillUses([
      { kind: 'experience', content: { items: [{ positions: [{ skills: ['React', 'react'] }, { skills: ['Go'] }] }] } },
      { kind: 'projects', content: { items: [{ skills: ['REACT'] }] } },
      { kind: 'skills', content: { items: [{ skills: ['Go'] }] } }
    ]);
    expect(Object.fromEntries(uses)).toEqual({ react: 2, go: 1 });
  });
});

describe('latin', () => {
  it('tells latin names from others', () => {
    expect(latin('Hassaan Café-2')).toBe(true);
    expect(latin('حسان')).toBe(false);
    expect(latin('哈桑')).toBe(false);
  });
});
