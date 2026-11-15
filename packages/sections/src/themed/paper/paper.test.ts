import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { Page, visitorConfig } from '@portfolioforge/engine';
import type { SectionKind } from '@portfolioforge/schema';
import { themes } from '@portfolioforge/themes';
import { words } from '@portfolioforge/themes/words/paper';
import { registry } from '../../index';
import { expectEditHooks } from '../testing';
import { paper } from './index';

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

describe('Paper layouts, tier 1', () => {
  it.each(TIER1)('%s has its own layout for every variant, none of them Classic’s', (kind) => {
    const own = paper[kind]!;
    expect(Object.keys(own).sort()).toEqual(Object.keys(registry[kind]!.variants).sort());
    const classic = new Set(Object.values(registry[kind]!.variants).map((v) => v.Component));
    for (const layout of Object.values(own)) expect(classic.has(layout.Component)).toBe(false);
  });

  it.each(TIER1.flatMap((kind) => Object.keys(paper[kind]!).map((v) => [kind, v] as const)))(
    '%s %s keeps the edit hooks',
    (kind, variant) => expectEditHooks('paper', kind, variant)
  );
});

describe('Paper right to left', () => {
  const config = visitorConfig({ ...demoConfig, site: { ...demoConfig.site, language: 'ar' } }, themes.paper!);
  const page = renderToStaticMarkup(createElement(Page, { config, registry }));

  it('draws its own words in Arabic', () => {
    for (const key of ['contents', 'top'] as const) expect(page).toContain(words.ar[key]);
    expect(page).not.toContain(words.en.contents);
  });
  it('sets the name in the title page and again in the colophon, isolated', () => {
    expect(page.match(/<bdi>Hassaan<\/bdi>/g)?.length).toBeGreaterThanOrEqual(2);
  });
  it('the CSS uses logical properties only', () => {
    const css = readFileSync(
      fileURLToPath(new URL('../../../../themes/src/paper/paper.css', import.meta.url)),
      'utf8'
    ).replace(/\/\*[\s\S]*?\*\//g, '');
    expect(css).not.toMatch(/(margin|padding|border)-(left|right)\b|text-align:\s*(left|right)|float:\s*(left|right)/);
    // The one physical `left` cancels the shared separator's 200vw stripe.
    expect(css.match(/\bleft:\s*[^;]+/g) ?? []).toEqual(['left: 0']);
    expect(css).not.toMatch(/\bright:/);
  });
});
