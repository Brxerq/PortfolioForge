import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { describe, expect, it } from 'vitest';
import { demoConfig, demoProfile, demoSiteExtras } from './index';

describe('demo profile', () => {
  it('uses the first name only', () => {
    expect(demoProfile.name).toBe('Hassaan');
  });

  it('points every address at example domains', () => {
    expect(demoProfile.email.endsWith('@example.com')).toBe(true);
    for (const s of demoProfile.socials) {
      if (s.href.startsWith('mailto:')) expect(s.href).toBe('mailto:hassaan@example.com');
      else expect(['example.com', 'github.com']).toContain(new URL(s.href).hostname);
      expect(s.href).toMatch(/example/);
    }
  });
});

describe('demo content of the shipped site', () => {
  const site = JSON.parse(
    readFileSync(fileURLToPath(new URL('../../../apps/site/portfolio.config.json', import.meta.url)), 'utf8')
  ) as PortfolioConfig;

  // The CV fill knows sample content only from here: a demo item the site adds must be listed, or it stays.
  it('lists every section, button and file the site shows on top of demoConfig', () => {
    const known = new Set([...demoConfig.sections, ...demoSiteExtras.sections].map((s) => s.id));
    expect(site.sections.map((s) => s.id).filter((id) => !known.has(id))).toEqual([]);
    for (const extra of demoSiteExtras.sections)
      expect(site.sections.find((s) => s.id === extra.id)?.content).toEqual(extra.content);
    const hero = site.sections.find((s) => s.kind === 'hero')!.content as { ctas: unknown[] };
    expect(hero.ctas).toContainEqual(demoSiteExtras.cta);
    expect(site.site.cv).toEqual(demoSiteExtras.cv);
  });
});
