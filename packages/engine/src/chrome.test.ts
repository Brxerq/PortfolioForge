import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import { REPO_URL, themes } from '@portfolioforge/themes';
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

  it.each(ALL.map((t) => t.id))('%s: picked sections all gone give the shell’s own links; [] gives none', (id) => {
    const own = firstNav(draw(look(id)));
    expect(firstNav(draw(look(id, { navSections: ['nope'] })))).toEqual(own);
    const none = firstNav(draw(look(id, { navSections: [] })));
    for (const link of own) expect(none).not.toContain(link);
  });

  it('a picked section without a heading shows too', () => {
    expect(firstNav(draw(look('classic', { navSections: ['about'] })))).toEqual(['about']);
  });
});

const HELD_DOCK = ['paper', 'studio'];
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
      // Paper and Studio hold dock 'themed' (see below): it draws as 'none'.
      const held = HELD_DOCK.includes(id) && axis === 'dock' ? 1 : 0;
      expect(new Set(drawn).size, axis).toBe(values.length - same - held);
      if (same) expect(drawn[0]).toBe(drawn[1]);
      if (held) expect(drawn[3]).toBe(drawn[0]);
    }
  });

  // Held on purpose: Paper and Studio drew no dock before every theme drew the chrome, and saved pages hold dock
  // 'themed' (the demo value, and what an old theme switch left), so it keeps that look: no dock. Pill and command draw.
  it.each(HELD_DOCK)('%s: dock themed draws no dock, as before; pill and command do', (id) => {
    const html = draw(look(id, { dock: 'themed' }));
    expect(html).not.toContain('pf-dock');
    expect(html).not.toContain('data-dock=');
    for (const dock of ['pill', 'command'] as const) expect(draw(look(id, { dock }))).toContain(`data-dock="${dock}"`);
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
    const html = draw(look('paper', { nav: 'rail', footer: 'signature', dock: 'pill' }));
    const labels = [...html.matchAll(/<nav\b[^>]*aria-label="([^"]+)"/g)].map((m) => m[1]);
    // The masthead's contents and the rail share "Sections": one shows on a wide screen, the other on a small one.
    expect(labels.filter((l) => l !== 'Sections')).toEqual([...new Set(labels.filter((l) => l !== 'Sections'))]);
    expect(html).toContain('data-dock="pill"');
  });
});

describe('site.credit', () => {
  const credits = (html: string) => html.split(`href="${REPO_URL}"`).length - 1;
  it.each(ALL.map((t) => t.id))('%s: the footer links to PortfolioForge unless site.credit is false', (id) => {
    const c = look(id);
    expect(credits(draw(c))).toBe(1);
    expect(credits(draw({ ...c, site: { ...c.site, credit: false } }))).toBe(0);
    expect(credits(draw(look(id, { footer: 'none' })))).toBe(0);
  });

  it('says it in the page language, with PortfolioForge as it is', () => {
    const html = draw({ ...look('classic'), site: { ...demoConfig.site, language: 'de' } });
    expect(html).toMatch(/Erstellt mit <bdi>PortfolioForge<\/bdi>/);
  });
});
