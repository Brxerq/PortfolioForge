import { describe, expect, it } from 'vitest';
import { Profile } from '@portfolioforge/schema';
import { cvLinks } from './links';

describe('cvLinks', () => {
  it('finds the email, the first profile page of each kind and the site the CV labels', () => {
    const text = `Hassaan - hassaan@example.com
https://www.linkedin.com/company/acme-labs | linkedin.com/in/example/ | https://github.com/example/pulse-board
github.com/example
Projects: https://pulse.example.com
Website: https://example.com/hassaan.
Reach me at office@example.com`;
    expect(cvLinks(text)).toEqual([
      { kind: 'email', handle: 'hassaan@example.com', href: 'mailto:hassaan@example.com' },
      { kind: 'linkedin', handle: 'example', href: 'https://linkedin.com/in/example' },
      { kind: 'github', handle: 'example', href: 'https://github.com/example' },
      { kind: 'website', handle: 'example.com/hassaan', href: 'https://example.com/hassaan' }
    ]);
  });

  it('reads the links a CV file has behind its words (as `fileText` writes them): a labelled site only', () => {
    const text = `Hassaan

Links in the file:
GitHub: https://github.com/example
Portfolio: https://example.com/
https://shop.example.com/ (Website)`;
    expect(cvLinks(text)).toEqual([
      { kind: 'github', handle: 'example', href: 'https://github.com/example' },
      { kind: 'website', handle: 'example.com', href: 'https://example.com' }
    ]);
  });

  it('keeps each different profile page of one kind, once each, so the fill can see the CV has two', () => {
    const text =
      'linkedin.com/in/example https://www.linkedin.com/in/Example linkedin.com/in/other a@example.com b@example.com';
    expect(cvLinks(text)).toEqual([
      { kind: 'email', handle: 'a@example.com', href: 'mailto:a@example.com' },
      { kind: 'linkedin', handle: 'example', href: 'https://linkedin.com/in/example' },
      { kind: 'linkedin', handle: 'other', href: 'https://linkedin.com/in/other' }
    ]);
  });

  it('words showing a profile page, followed by the address they link to, are one link: the address', () => {
    const text = `a@example.com
linkedin.com/in/example https://www.linkedin.com/in/example-2/ | github.com/example`;
    expect(cvLinks(text)).toEqual([
      { kind: 'email', handle: 'a@example.com', href: 'mailto:a@example.com' },
      { kind: 'linkedin', handle: 'example-2', href: 'https://www.linkedin.com/in/example-2' },
      { kind: 'github', handle: 'example', href: 'https://github.com/example' }
    ]);
  });

  it('words showing a profile page, with the link behind them listed at the end, are one link: that link', () => {
    const text = `a@example.com | linkedin.com/in/example

Links in the file:
linkedin . com / in / example: https://www.linkedin.com/in/example-2/`;
    expect(cvLinks(text)).toEqual([
      { kind: 'email', handle: 'a@example.com', href: 'mailto:a@example.com' },
      { kind: 'linkedin', handle: 'example-2', href: 'https://www.linkedin.com/in/example-2' }
    ]);
  });

  it('one site written two ways is one link: www., a trailing slash or the case', () => {
    const text = `Website: https://www.example.com/me/
Portfolio: https://example.com/Me
github.com/example https://www.github.com/Example/`;
    expect(cvLinks(text)).toEqual([
      { kind: 'website', handle: 'www.example.com/me', href: 'https://www.example.com/me' },
      { kind: 'github', handle: 'example', href: 'https://github.com/example' }
    ]);
    // An http:// link is never taken, so it cannot make a second one either.
    expect(cvLinks('Website: https://example.com\nBlog: http://example.com')).toHaveLength(1);
  });

  it('an unlabelled site, an http link and a repo or company page are not the person own', () => {
    expect(cvLinks('Built https://pulse.example.com at https://acme.example.com')).toEqual([]);
    expect(cvLinks('Website: http://example.com\nhttp://github.com/example')).toEqual([]);
    expect(cvLinks('https://gitlab.com/example/tool https://www.linkedin.com/company/acme-labs')).toEqual([]);
  });

  it('an address alone on a contact line is the own site; a tool name or a word on that line is not', () => {
    expect(cvLinks('Hassaan\nPhone: +1 555 0100 | Email: hassaan@example.com | Example City | example.com')).toEqual([
      { kind: 'email', handle: 'hassaan@example.com', href: 'mailto:hassaan@example.com' },
      { kind: 'phone', handle: '+1 555 0100', href: 'tel:+15550100' },
      { kind: 'website', handle: 'example.com', href: 'https://example.com' }
    ]);
    expect(cvLinks('hassaan@example.com · https://example.com/me/ · github.com/example')).toEqual([
      { kind: 'email', handle: 'hassaan@example.com', href: 'mailto:hassaan@example.com' },
      { kind: 'website', handle: 'example.com/me', href: 'https://example.com/me' },
      { kind: 'github', handle: 'example', href: 'https://github.com/example' }
    ]);
    // Not alone, a file name, or on a line without an email or a phone number.
    expect(cvLinks('hassaan@example.com | Node.js Developer | index.js\nexample.com')).toEqual([
      { kind: 'email', handle: 'hassaan@example.com', href: 'mailto:hassaan@example.com' }
    ]);
  });

  it('a word with a dot is not a link, and a link the profile does not take is left out', () => {
    expect(cvLinks('Node.js, Vue.js and React.')).toEqual([]);
    expect(cvLinks(`Website: https://example.com/${'x'.repeat(2100)}\nWebsite: https://example.com/ok`)).toEqual([
      { kind: 'website', handle: 'example.com/ok', href: 'https://example.com/ok' }
    ]);
    expect(Profile.shape.socials.safeParse(cvLinks('github.com/example Site: https://example.com')).success).toBe(true);
  });

  it('finds the phone number: one the CV labels, or one with its country code; years are not one', () => {
    const phone = { kind: 'phone', handle: '+1 555 0100', href: 'tel:+15550100' };
    expect(cvLinks('Hassaan | +1 555 0100 | Example City')).toEqual([phone]);
    expect(cvLinks('Mobile: (555) 010-0100\nTel: +1 555 0100')).toEqual([
      { kind: 'phone', handle: '(555) 010-0100', href: 'tel:5550100100' }
    ]);
    expect(cvLinks('Mobile developer 2019 - 2021, 30+ 2020 2021 2022 projects')).toEqual([]);
    expect(Profile.shape.socials.safeParse([phone]).success).toBe(true);
  });

  it('finds the profile pages of the other kinds, a Reddit user and a Mastodon page on its own host', () => {
    const text = `t.me/example reddit.com/user/example reddit.com/r/example https://example.social/@hassaan
calendly.com/example twitch.tv/example https://example.com/@team`;
    expect(cvLinks(text).map((s) => [s.kind, s.handle])).toEqual([
      ['telegram', 'example'],
      ['reddit', 'example'],
      ['mastodon', '@hassaan@example.social'],
      ['calendar', 'example'],
      ['twitch', 'example'],
      ['mastodon', '@team@example.com']
    ]);
  });

  it('takes a video or a site page for no one’s profile', () => {
    const text = `Hassaan
Demo: https://youtube.com/watch?v=abcdefghijk | https://youtu.be/abcdefghijk | https://vimeo.com/123456
https://github.com/sponsors | https://youtube.com/@example`;
    expect(cvLinks(text).map((l) => [l.kind, l.handle])).toEqual([['youtube', '@example']]);
  });
});
