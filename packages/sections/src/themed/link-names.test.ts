import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { Page, visitorConfig } from '@portfolioforge/engine';
import { themes } from '@portfolioforge/themes';
import { registry } from '../index';

const text = (html: string) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, '');

/** WCAG 2.5.3: a link's accessible name starts with its visible text. */
describe.each(['classic', 'terminal', 'forge', 'paper', 'studio'] as const)('%s link names', (id) => {
  const config = visitorConfig(demoConfig, themes[id]!);
  const html = renderToStaticMarkup(createElement(Page, { config, registry }));

  it('every link name starts with its visible text', () => {
    const bad: string[] = [];
    for (const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)) {
      const label = /aria-label="([^"]*)"/.exec(m[1]!)?.[1];
      if (label === undefined) continue;
      const inner = (m[2] ?? '')
        .replace(/<span class="sr-only">[\s\S]*?<\/span>/g, '')
        .replace(/<[^>]*aria-hidden[^>]*>[\s\S]*?<\/\w+>/g, '');
      const visible = text(inner);
      const name = label.replace(/&amp;/g, '&').replace(/&#x27;/g, "'");
      if (visible && !name.toLowerCase().replace(/\s+/g, '').startsWith(visible.toLowerCase()))
        bad.push(`${visible} -> ${name}`);
    }
    expect(bad).toEqual([]);
  });

  it('no aria-label on a span without a role', () => {
    expect([...html.matchAll(/<span\b(?![^>]*\brole=)[^>]*\baria-label=[^>]*>/g)].map((m) => m[0])).toEqual([]);
  });
});
