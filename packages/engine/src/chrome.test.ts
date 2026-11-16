import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import { themes } from '@portfolioforge/themes';
import { Page, visitorConfig } from './index';

const ALL = Object.values(themes);
/** A theme's own look: the demo with the theme's defaults, as picking it in the builder gives. */
const look = (id: string, chrome: Partial<PortfolioConfig['chrome']> = {}): PortfolioConfig => {
  const c = visitorConfig(demoConfig, themes[id as keyof typeof themes]!);
  return { ...c, chrome: { ...c.chrome, ...chrome } };
};
const draw = (c: PortfolioConfig) => renderToStaticMarkup(createElement(Page, { config: c, registry }));
/** The section links of the page's first nav: the main one in every theme. */
const firstNav = (html: string) =>
  [...(/<nav\b[\s\S]*?<\/nav>/.exec(html)?.[0] ?? '').matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);

describe('chrome.navSections', () => {
  it.each(ALL.map((t) => t.id))('%s: the picked sections in their order, unknown and hidden ids skipped', (id) => {
    const c = look(id, { navSections: ['contact', 'nope', 'education', 'experience', 'stack'] });
    c.sections = c.sections.map((s) => (s.id === 'education' ? { ...s, enabled: false } : s));
    expect(firstNav(draw(c))).toEqual(['contact', 'experience', 'stack']);
  });

  it.each(ALL.map((t) => t.id))('%s: unset keeps the shell’s own links', (id) => {
    const own = firstNav(draw(look(id)));
    expect(own.length).toBeGreaterThan(0);
    expect(own).not.toContain('hero');
  });

  it('a picked section without a heading shows too', () => {
    expect(firstNav(draw(look('classic', { navSections: ['about'] })))).toEqual(['about']);
  });
});
