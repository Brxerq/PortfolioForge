// profile.shortName (Studio's big name and bar pill) and the hero quote and counted figures (Paper's front page).
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import { Page, visitorConfig } from '@portfolioforge/engine';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { themes } from '@portfolioforge/themes';
import { registry } from '../index';

const render = (theme: 'studio' | 'paper', edit: (c: PortfolioConfig) => void) => {
  const config = structuredClone(visitorConfig(demoConfig, themes[theme]!));
  edit(config);
  return renderToStaticMarkup(createElement(Page, { config, registry }));
};
const hero = (c: PortfolioConfig) => c.sections.find((s) => s.kind === 'hero')!.content as Record<string, unknown>;

describe('Studio name', () => {
  it('sets the short name large, the rest small before it in reading order, and on the bar pill', () => {
    const page = render('studio', (c) => {
      c.profile.name = 'Ada Byron Lovelace';
      c.profile.shortName = 'Lovelace';
    });
    expect(page).toMatch(/st-name-rest">Ada Byron<\/bdi> <bdi class="st-name-big">Lovelace</);
    expect(page).toContain('<bdi>Lovelace</bdi>');
  });
  it('without one, sets the first word large', () => {
    const page = render('studio', (c) => {
      c.profile.name = 'Ada Lovelace';
    });
    expect(page).toMatch(/st-name-big">Ada<\/bdi> <bdi class="st-name-rest">Lovelace</);
  });
});

describe('Paper front page', () => {
  it('draws the pull quote and who said it', () => {
    const page = render('paper', (c) => {
      hero(c).quote = { text: 'Ship small things often.', by: 'Sam Example' };
    });
    expect(page).toMatch(/class="pp-pull"><blockquote dir="auto"><p>Ship small things often\.<\/p>/);
    expect(page).toContain('<bdi>Sam Example</bdi>');
  });
  it('without a stats section, counts the figures from the page', () => {
    const page = render('paper', (c) => {
      c.sections = c.sections.filter((s) => s.kind !== 'stats');
    });
    const places = (demoConfig.sections.find((s) => s.kind === 'clients')?.content as { places: unknown[] }).places;
    expect(places.length).toBeGreaterThanOrEqual(2);
    expect(page).toContain('countries with clients');
    expect(page).toMatch(new RegExp(`<bdi dir="ltr">${places.length}</bdi>`));
  });
});

describe('joined sections', () => {
  // The demos right after the open source: one section with two lists, so no number, letter or link of their own.
  const lab = (c: PortfolioConfig) => {
    const repos = c.sections.findIndex((s) => s.kind === 'open-source');
    const demos = c.sections.find((s) => s.kind === 'showcase')!;
    c.sections = c.sections.filter((s) => s !== demos);
    c.sections.splice(repos + 1, 0, { ...demos, enabled: true });
  };
  it('Studio draws the demos under the open source, with no link of their own', () => {
    const page = render('studio', lab);
    const demos = demoConfig.sections.find((s) => s.kind === 'showcase')!;
    expect(page).toMatch(new RegExp(`st-joined"><h2 id="${demos.id}-title" class="sr-only"`));
    expect(page).not.toContain(`href="#${demos.id}"`);
  });
  it('Paper letters the front page A and gives the demos a list head, no letter', () => {
    const page = render('paper', lab);
    expect(page).toMatch(/pp-index-letter">A<\/span><bdi>Front page</);
    const demos = demoConfig.sections.find((s) => s.kind === 'showcase')!;
    expect(page).toMatch(new RegExp(`<h2 id="${demos.id}-title" data-slot="panel-title" class="pp-listhead"`));
    expect(page).not.toContain(`href="#${demos.id}"`);
  });
});
