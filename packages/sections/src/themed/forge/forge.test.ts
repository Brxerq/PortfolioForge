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

/** A class only Midnight's layout of each kind draws. */
const MARK: Record<string, string> = {
  hero: 'forge-nameplate',
  // The bio is the hero's lead when the page has a hero; About keeps the person's lines.
  about: 'forge-facts',
  experience: 'forge-experience',
  projects: 'forge-work',
  skills: 'forge-skillset',
  education: 'forge-education',
  socials: 'forge-links',
  contact: 'forge-reach',
  stats: 'forge-numerals'
};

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
    const section = page.slice(page.indexOf('<section id="x"'));
    const html = section.slice(0, section.indexOf('</section>'));
    expect(html).toContain(MARK[kind]);
    // Some visible word of the section (its heading, a label, a button) comes from the Arabic strings.
    expect(html).toMatch(/[؀-ۿ]/);
  });

  it('forge.css sets sides with logical properties only', () => {
    const css = readFileSync(new URL('../../../../themes/src/forge/forge.css', import.meta.url), 'utf8')
      .replace(/\r\n/g, '\n')
      .replace(/\/\*[\s\S]*?\*\//g, '');
    expect(css).not.toMatch(
      /(margin|padding|border)-(left|right)\b|border-(top|bottom)-(left|right)-radius|[\s{;](left|right):|(text-align|float|clear):\s*(left|right)/
    );
    // A sideways move is flipped for right to left, or is the button's sheen (a light sweep, the same both ways).
    for (const [, selector] of css.matchAll(/([^{}]+)\{[^{}]*translateX\([^{}]*\}/g)) {
      const s = selector!.trim();
      if (s.includes('sheen') || s.includes('.forge-btn::after') || s.includes("[dir='rtl']")) continue;
      expect(css, s).toContain(s.replace("html[data-theme='forge']", "html[data-theme='forge'][dir='rtl']"));
    }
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
