import { describe, expect, it } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { withProfile } from './site-title';

/** Types `names` one after another into the name field, keeping the last name that was not empty, as the field does. */
function typed(c: PortfolioConfig, ...names: string[]) {
  let last = '';
  return names.reduce((acc, name) => {
    if (acc.profile.name.trim()) last = acc.profile.name;
    return withProfile(acc, { ...acc.profile, name }, last);
  }, c);
}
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

  it('a name cleared with Backspace and typed again still puts the new name in the title', () => {
    const cleared = typed(demoConfig, 'Hassaa', 'H', '');
    expect(cleared.site.title).toBe('H - Full-stack developer');
    expect(typed(demoConfig, 'Hassaa', 'H', '', 'S', 'Sam').site.title).toBe('Sam - Full-stack developer');
    expect(typed(demoConfig, '', 'Sam').site.title).toBe('Sam - Full-stack developer');
  });

  it('changes the old name only as a whole word', () => {
    const named = (name: string, title: string) => ({ ...titled(title), profile: { ...demoConfig.profile, name } });
    expect(typed(named('Al', 'Alice Portfolio'), 'Bo').site.title).toBe('Alice Portfolio');
    expect(typed(named('ed', 'Full-stack developer'), 'Jo').site.title).toBe('Full-stack developer');
    expect(typed(named('Al', 'Alice and Al'), 'Bo').site.title).toBe('Alice and Bo');
    expect(typed(named('Zoë', 'Zoëy and Zoë'), 'Bo').site.title).toBe('Zoëy and Bo');
    expect(typed(named('A.B', 'AxB and A.B'), 'Bo').site.title).toBe('AxB and Bo');
  });

  it('a title that would pass 120 characters stays as it was, not cut', () => {
    const long = titled(`Hassaan ${'x'.repeat(110)}`);
    expect(typed(long, 'y'.repeat(80)).site).toBe(long.site);
  });
});
