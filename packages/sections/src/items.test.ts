import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { Page } from '@portfolioforge/engine';
import { registry } from './index';

// `data-pf-item` is the item's index in the content list, not its place on the page: the builder edits that item.

/** The page with one section of `kind`, id `x`, and its `data-pf-item` marks in page order, with their text. */
function marks(kind: string, items: unknown[]) {
  const def = registry[kind as keyof typeof registry]!;
  const config: PortfolioConfig = {
    ...demoConfig,
    sections: [{ id: 'x', kind: def.kind, variant: Object.keys(def.variants)[0]!, enabled: true, content: { items } }]
  };
  // No DOM here: each mark's text runs to the next mark (marks are never nested), which holds the item's own text.
  const html = renderToStaticMarkup(createElement(Page, { config, registry }));
  return html
    .split('data-pf-item="')
    .slice(1)
    .map((chunk) => ({ at: Number(/^\d+/.exec(chunk)![0]), text: chunk.replace(/<[^>]*>/g, ' ') }));
}

/** Every mark's text holds the name of the item at its index. */
const matches = (found: { at: number; text: string }[], names: string[]) => {
  expect(found.length).toBeGreaterThan(0);
  for (const m of found) expect(m.text).toContain(names[m.at]);
};

describe('data-pf-item is the content index', () => {
  it('writing: listed newest first', () => {
    const post = (title: string, date: string) => ({ title, date, link: 'https://example.com/a', tags: [] });
    const items = [post('Oldest', '2024-01'), post('Newest', '2026-03-14'), post('Middle', '2025-06')];
    const found = marks('writing', items);
    expect(found.map((m) => m.at)).toEqual([1, 2, 0]);
    matches(
      found,
      items.map((x) => x.title)
    );
  });

  it('experience: part-time jobs listed apart', () => {
    const job = (id: string, company: string, side: boolean) => ({
      id,
      company,
      current: false,
      side,
      positions: [{ title: 'Developer', start: '2024', highlights: [], skills: [] }]
    });
    const items = [job('a', 'Side Co', true), job('b', 'Main Co', false), job('c', 'Other Co', false)];
    const found = marks('experience', items);
    expect(new Set(found.map((m) => m.at))).toEqual(new Set([0, 1, 2]));
    matches(
      found,
      items.map((x) => x.company)
    );
  });

  it('projects: client sites listed apart', () => {
    const project = (id: string, title: string, client: boolean) => ({ id, title, role: 'Build', skills: [], client });
    const items = [
      project('a', 'Client One', true),
      project('b', 'Own Two', false),
      project('c', 'Client Three', true)
    ];
    const found = marks('projects', items);
    expect(new Set(found.map((m) => m.at))).toEqual(new Set([0, 1, 2]));
    matches(
      found,
      items.map((x) => x.title)
    );
  });
});
