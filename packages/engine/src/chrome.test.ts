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

const AXES = {
  nav: ['top', 'pill', 'rail', 'floating'],
  footer: ['line', 'columns', 'signature', 'none'],
  dock: ['none', 'pill', 'command', 'themed']
} as const;
// React's useId differs with the tree's shape; the rest of the markup is what a visitor gets.
const plain = (html: string) => html.replace(/_R_[A-Za-z0-9]+_/g, 'ID');

describe('chrome.nav, footer and dock', () => {
  it.each(ALL.map((t) => t.id))('%s: each value draws something different', (id) => {
    for (const [axis, values] of Object.entries(AXES)) {
      const drawn = values.map((v) => plain(draw(look(id, { [axis]: v }))));
      // Paper draws its colophon for footer 'line' as for 'columns' on purpose: saved Paper pages hold 'line' from the
      // old builder footer switch, and drew the colophon then.
      const same = id === 'paper' && axis === 'footer' ? 1 : 0;
      expect(new Set(drawn).size, axis).toBe(values.length - same);
      if (same) expect(drawn[0]).toBe(drawn[1]);
    }
  });

  it.each(ALL.map((t) => t.id))('%s: its own values draw its own chrome only, as before', (id) => {
    const html = draw(look(id));
    expect(html).not.toContain('pf-chrome');
    expect(html).not.toMatch(/data-nav=|data-dock="/);
  });

  it('the command dock shows Ctrl K until the platform is known, as the menu button does', () => {
    expect(draw(look('classic', { dock: 'command' }))).toContain('<kbd aria-hidden="true">Ctrl K</kbd>');
  });

  it('a rail or floating nav, a footer and a dock of the shared kind each have a unique name', () => {
    const html = draw(look('paper', { nav: 'rail', footer: 'signature', dock: 'themed' }));
    const labels = [...html.matchAll(/<nav\b[^>]*aria-label="([^"]+)"/g)].map((m) => m[1]);
    // The masthead's contents and the rail share "Sections": one shows on a wide screen, the other on a small one.
    expect(labels.filter((l) => l !== 'Sections')).toEqual([...new Set(labels.filter((l) => l !== 'Sections'))]);
    expect(html).toContain('data-dock="themed"');
  });
});
