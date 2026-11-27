import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { Page } from '@portfolioforge/engine';
import { THEME_IDS, type PortfolioConfig } from '@portfolioforge/schema';
import { getTheme, SHELL_EN } from '@portfolioforge/themes';
import { registry } from './index';

const N = 10;

/** The demo page with one list section of `N` items (copies of the demo's) on its own page, in `theme`. */
function withPage(theme: (typeof THEME_IDS)[number], kind: 'projects' | 'experience' | 'showcase') {
  const c = structuredClone(demoConfig) as PortfolioConfig;
  const t = getTheme(theme);
  c.look = { ...c.look, theme, palette: t.palettes[0].id, fonts: t.fonts[0].id };
  const section = c.sections.find((s) => s.kind === kind)!;
  const items = (section.content as { items: Record<string, unknown>[] }).items;
  const many = Array.from({ length: N }, (_, i) => {
    const item = structuredClone(items[i % items.length]!);
    if ('id' in item) item.id = `${String(item.id)}-${i}`;
    if (kind === 'projects') item.client = false;
    if (kind === 'experience') item.side = false;
    return item;
  });
  section.content = { ...(section.content as object), items: many };
  section.page = true;
  return { c, id: section.id };
}

const itemsIn = (html: string, id: string) => {
  const start = html.indexOf(`id="${id}"`);
  const section = html.slice(start, html.indexOf('</section>', start));
  return new Set([...section.matchAll(/data-pf-item="(\d+)"/g)].map((m) => m[1])).size;
};

describe('a section with its own page', () => {
  for (const theme of THEME_IDS)
    for (const kind of ['projects', 'experience', 'showcase'] as const) {
      it(`${theme} ${kind}: the own page has every item in its HTML, home the first 6 and View all`, () => {
        const { c, id } = withPage(theme, kind);
        const own = renderToStaticMarkup(createElement(Page, { config: c, registry, only: [id], path: `${id}/` }));
        expect(itemsIn(own, id)).toBe(N);
        const home = renderToStaticMarkup(createElement(Page, { config: c, registry }));
        expect(itemsIn(home, id)).toBe(6);
        expect(home).toContain(`href="/${id}/">${SHELL_EN.viewAll}<`);
      });
    }
});
