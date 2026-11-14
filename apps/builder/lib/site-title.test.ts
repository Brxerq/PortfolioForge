import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { withProfile } from './site-title';

/** Types `names` one after another into the name field, as each keystroke does. */
const typed = (c: PortfolioConfig, ...names: string[]) =>
  names.reduce((acc, name) => withProfile(acc, { ...acc.profile, name }), c);
const titled = (title: string) => ({ ...demoConfig, site: { ...demoConfig.site, title } });

describe('the site title follows the name', () => {
  it('a title with the old name gets the new one, keystroke by keystroke', () => {
    expect(typed(demoConfig, 'Hassaa', 'S', 'Sa', 'Sam').site.title).toBe('Sam - Full-stack developer');
    expect(typed(demoConfig, 'Sam $& Co').site.title).toBe('Sam $& Co - Full-stack developer');
  });

  it('a title the person wrote without the name stays, and so does the rest of the config', () => {
    const own = titled('My work');
    expect(typed(own, 'Sam').site).toBe(own.site);
    expect(typed(own, 'Sam').profile.name).toBe('Sam');
    // A one-letter name: only its first place in the title changes.
    expect(typed(typed(titled('A - About A'), 'A'), 'B').site.title).toBe('B - About A');
  });

  it('an emptied name leaves the title; typing again does not change it (the known limit)', () => {
    const next = typed(demoConfig, '', 'Sam');
    expect(next.site.title).toBe(demoConfig.site.title);
    expect(next.profile.name).toBe('Sam');
  });

  it('keeps the title within 120 characters', () => {
    expect(typed(titled(`Hassaan ${'x'.repeat(110)}`), 'y'.repeat(80)).site.title).toHaveLength(120);
  });
});
