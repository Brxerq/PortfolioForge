import { describe, expect, it } from 'vitest';
import { Profile } from '@portfolioforge/schema';
import { cvLinks } from './links';

describe('cvLinks', () => {
  it('finds the links and the email a CV gives, in order, without repeats', () => {
    const text = `Hassaan - hassaan@example.com
github.com/example | https://www.linkedin.com/in/hassaan-example/ | https://example.com/blog.
Again: https://github.com/example and http://portfolio.example.com`;
    expect(cvLinks(text)).toEqual([
      { kind: 'email', handle: 'hassaan@example.com', href: 'mailto:hassaan@example.com' },
      { kind: 'github', handle: 'example', href: 'https://github.com/example' },
      { kind: 'linkedin', handle: 'hassaan-example', href: 'https://www.linkedin.com/in/hassaan-example' },
      { kind: 'website', handle: 'example.com/blog', href: 'https://example.com/blog' },
      { kind: 'website', handle: 'portfolio.example.com', href: 'https://portfolio.example.com' }
    ]);
  });

  it('a word with a dot is not a link, and what it finds fits the profile', () => {
    expect(cvLinks('Node.js, Vue.js and React.')).toEqual([]);
    const many = Array.from({ length: 30 }, (_, i) => `https://example.com/${i}`).join(' ');
    const socials = cvLinks(`${many} https://example.com/${'x'.repeat(2100)}`);
    expect(socials).toHaveLength(20);
    expect(Profile.shape.socials.safeParse(socials).success).toBe(true);
  });
});
