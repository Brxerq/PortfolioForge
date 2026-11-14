import { describe, expect, it } from 'vitest';
import { Profile } from '@portfolioforge/schema';
import { cvLinks } from './links';

describe('cvLinks', () => {
  it('finds the email and the first link of each kind, in order', () => {
    const text = `Hassaan - hassaan@example.com
github.com/example | https://www.linkedin.com/in/example | https://example.com/hassaan.
Projects: https://github.com/example/pulse-board, https://pulse.example.com and http://acme.example.com
Reach me at office@example.com`;
    expect(cvLinks(text)).toEqual([
      { kind: 'email', handle: 'hassaan@example.com', href: 'mailto:hassaan@example.com' },
      { kind: 'github', handle: 'example', href: 'https://github.com/example' },
      { kind: 'linkedin', handle: 'example', href: 'https://www.linkedin.com/in/example' },
      { kind: 'website', handle: 'example.com/hassaan', href: 'https://example.com/hassaan' }
    ]);
  });

  it('a word with a dot is not a link, and a link the profile does not take is left out', () => {
    expect(cvLinks('Node.js, Vue.js and React.')).toEqual([]);
    const socials = cvLinks(`https://example.com/${'x'.repeat(2100)} https://example.com/ok`);
    expect(socials).toEqual([{ kind: 'website', handle: 'example.com/ok', href: 'https://example.com/ok' }]);
    expect(Profile.shape.socials.safeParse(cvLinks('github.com/example https://example.com')).success).toBe(true);
  });
});
