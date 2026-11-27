import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { demoCompanies, demoConfig } from '@portfolioforge/demo-data';
import { parseConfig, type PortfolioConfig } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import { check } from '../check';
import { FULL_CV, FULL_REPLY } from '../cv/fixtures/full-cv';
import { removeSection, setProfile, updateSection } from '../history';
import { suggestions } from '../score';
import { missing } from '../score/missing';
import { applyCv, CV_PARTS_OFF, cvParts, pickCv, proposeCv, type CvFound } from './cv';
import type { Ask } from './types';

// The whole portfolio from a CV: every part the CV has goes into the page, the demo person's content goes, and
// what the CV does not have is on the missing list until the person adds it.

// The reply as it is, with no FAKE line in the text: what is sent is the CV alone, so a link only the reply has
// is not in it.
const ask: Ask = async () => ({ ok: true, value: FULL_REPLY });

/** The fill of the demo from `FULL_CV`, as Accept writes it, and what the reply was read as. */
async function built() {
  let found: CvFound | undefined;
  const r = await proposeCv({ config: demoConfig, text: FULL_CV, ask, onFill: (f) => (found = f) });
  if (!r.ok || !found) throw new Error(r.ok ? 'no fill' : r.message);
  return { config: r.proposal.proposed, found };
}
const section = (c: PortfolioConfig, kind: string) => c.sections.find((s) => s.kind === kind)!;
const items = (c: PortfolioConfig, kind: string) => (section(c, kind).content as { items: unknown[] }).items;
const ids = (c: PortfolioConfig) => missing(c).map((m) => m.id);

describe('the whole portfolio from a CV', () => {
  it('leaves the phone number out until the person ticks it', async () => {
    const { found } = await built();
    const parts = cvParts(found).filter((p) => !CV_PARTS_OFF.includes(p));
    expect(parts).not.toContain('phone');
    const socials = applyCv(demoConfig, pickCv(found, parts)).profile.socials;
    expect(socials.some((s) => s.kind === 'phone')).toBe(false);
    expect(socials.some((s) => s.kind === 'github')).toBe(true);
    const ticked = applyCv(demoConfig, pickCv(found, ['phone'])).profile.socials;
    expect(ticked.filter((s) => s.kind === 'phone')).toEqual(found.socials.filter((s) => s.kind === 'phone'));
  });

  it('takes every part the CV has, into a page that passes check()', async () => {
    const { config, found } = await built();
    expect(check(config).issues).toEqual([]);
    expect(cvParts(found)).toEqual([
      'profile',
      'socials',
      'phone',
      'about',
      'experience',
      'education',
      'certifications',
      'skills',
      'projects',
      'testimonials',
      'openSource',
      'stats',
      'services',
      'publications',
      'sample'
    ]);
    // The summary, the place and the email; the phone and every link come from the CV text.
    expect(config.profile).toMatchObject(FULL_REPLY.profile);
    expect(config.profile.socials).toEqual([
      { kind: 'github', handle: 'example', href: 'https://github.com/example' },
      { kind: 'linkedin', handle: 'hassaan-example', href: 'https://linkedin.com/in/hassaan-example' },
      { kind: 'website', handle: 'hassaan.example.com', href: 'https://hassaan.example.com' },
      { kind: 'email', handle: 'hassaan@example.com', href: 'mailto:hassaan@example.com' },
      { kind: 'phone', handle: '+1 555 0100', href: 'tel:+15550100' },
      { kind: 'mastodon', handle: '@hassaan@example.social', href: 'https://example.social/@hassaan' }
    ]);
    expect(config.site).toMatchObject({
      title: 'Hassaan - Backend developer',
      description: 'Backend developer with 8 years of experience in payment systems.'
    });
    // Volunteer work is side work; an award is a certificate; the languages are a skill group.
    expect(items(config, 'experience')).toMatchObject([
      { id: 'northwind', company: 'Northwind', side: false },
      { id: 'example-shelter', company: 'Example Shelter', side: true }
    ]);
    expect(section(config, 'education').content).toEqual({
      items: FULL_REPLY.education,
      certifications: FULL_REPLY.certifications
    });
    expect(items(config, 'skills')).toEqual(FULL_REPLY.skills);
    expect(items(config, 'testimonials')).toEqual(FULL_REPLY.testimonials);
    // New sections, with the CV's items and none of the kind's sample items.
    // An empty unit is no unit: the page gets no suffix.
    expect(section(config, 'stats')).toMatchObject({
      enabled: true,
      content: { items: FULL_REPLY.stats.map(({ label, number }) => ({ label, number })) }
    });
    expect(items(config, 'stats')[0]).not.toHaveProperty('suffix');
    expect(section(config, 'services')).toMatchObject({ enabled: true, content: { items: FULL_REPLY.services } });
    expect(section(config, 'custom')).toMatchObject({
      title: 'Publications',
      enabled: true,
      content: { text: '**Payments without tears**, Example Conference, 2024', buttons: [] }
    });
  });

  it('a link the CV text does not have is left out, and an open source item with it', async () => {
    const { config } = await built();
    expect(items(config, 'projects')).toMatchObject([
      { title: 'Ledger Kit', link: 'https://ledger.example.com' },
      { title: 'Night Shift' }
    ]);
    expect(items(config, 'projects')[1]).not.toHaveProperty('link');
    expect(items(config, 'open-source')).toEqual([FULL_REPLY.openSource[0]]);
  });

  it('leaves no demo content: what the CV has nothing for is emptied and hidden', async () => {
    const { config } = await built();
    const page = JSON.stringify(config);
    for (const name of demoCompanies.filter((c) => c !== 'Northwind')) expect(page).not.toContain(name);
    expect(page).not.toContain('made-up demo data');
    expect(config.profile).not.toHaveProperty('availability');
    expect(config.profile).not.toHaveProperty('timeZone');
    expect(config.profile).not.toHaveProperty('flipHeadlines');
    for (const id of ['clients', 'ai-demos', 'activity'])
      expect(config.sections.find((s) => s.id === id)).toMatchObject({ enabled: false });
    expect(items(config, 'showcase')).toEqual([]);
    expect(suggestions(config).filter((s) => s.check === 'demo-content')).toEqual([]);
    // The CV's own email is the demo's too: it stays, and so does the button to it.
    expect((section(config, 'hero').content as { ctas: unknown[] }).ctas).toHaveLength(2);
  });

  it('without the sample part the demo content stays; with it alone, only the demo content goes', async () => {
    const { found } = await built();
    const kept = applyCv(
      demoConfig,
      pickCv(
        found,
        cvParts(found).filter((p) => p !== 'sample')
      )
    );
    expect(section(kept, 'clients')).toBe(section(demoConfig, 'clients'));
    expect(kept.profile.availability).toBe(demoConfig.profile.availability);
    const cleared = applyCv(demoConfig, pickCv(found, ['sample']));
    expect(check(cleared).issues).toEqual([]);
    // The picture stays, for the page to have one; the missing list asks for the person's own.
    const { name, headline, avatar } = demoConfig.profile;
    expect(cleared.profile).toEqual({ name, headline, avatar, bio: [], socials: [] });
    expect(cleared.site).toMatchObject({ title: 'Hassaan', description: '' });
    expect(cleared.sections.filter((s) => s.enabled).map((s) => s.kind)).toEqual([
      'hero',
      'socials',
      'about',
      'contact'
    ]);
    expect((section(cleared, 'hero').content as { ctas: unknown[] }).ctas).toEqual([
      { label: 'See my work', href: '#projects' }
    ]);
  });

  it("takes the shipped site's own demo content off too: numbers, certificates, blog, Book a call, the CV file", async () => {
    const { found } = await built();
    const site = parseConfig(
      JSON.parse(readFileSync(fileURLToPath(new URL('../../../site/portfolio.config.json', import.meta.url)), 'utf8'))
    );
    if (!site.ok) throw new Error('the site config does not load');
    const cleared = applyCv(site.config, pickCv(found, ['sample']));
    expect(check(cleared).issues).toEqual([]);
    for (const kind of ['stats', 'certificates', 'blog'])
      expect(cleared.sections.find((s) => s.kind === kind)).toMatchObject({ enabled: false });
    // Hidden with empty lists, not the kind's own sample posts, so the missing list names them.
    expect(missing(cleared).map((m) => m.id)).toEqual(
      expect.arrayContaining(['missing-section:stats', 'missing-section:certificates', 'missing-section:blog'])
    );
    expect(cleared.site).not.toHaveProperty('cv');
    expect((section(cleared, 'hero').content as { ctas: { label: string }[] }).ctas.map((c) => c.label)).toEqual([
      'See my work'
    ]);
  });

  it("what is the person's own is not taken for demo content", () => {
    const own = updateSection(setProfile(demoConfig, { location: 'Example City' }), 'stack', {
      content: { items: [{ name: 'Go', group: 'Backend' }] }
    });
    const cleared = applyCv(own, {
      profile: {},
      experience: [],
      education: [],
      certifications: [],
      skills: [],
      projects: [],
      sample: true
    });
    expect(cleared.profile.location).toBe('Example City');
    expect(section(cleared, 'skills')).toBe(section(own, 'skills'));
  });
});

describe('stats and client sites', () => {
  const withReply = async (reply: Record<string, unknown>, text = FULL_CV) => {
    const r = await proposeCv({
      config: demoConfig,
      text,
      ask: async () => ({ ok: true, value: { ...FULL_REPLY, ...reply } })
    });
    if (!r.ok) throw new Error(r.message);
    return r.proposal.proposed;
  };

  it('keeps a unit in the suffix and the label clean', async () => {
    const config = await withReply({ stats: [{ label: 'Error rate cut', number: 40, suffix: '%' }] });
    expect(items(config, 'stats')).toEqual([{ label: 'Error rate cut', number: 40, suffix: '%' }]);
    expect(check(config).issues).toEqual([]);
  });

  it('a client site is a client project with its link, and its job bullet goes', async () => {
    const text = `${FULL_CV}
Client sites: https://shop.example.com`;
    const job = FULL_REPLY.experience[0]!;
    const config = await withReply(
      {
        experience: [
          {
            ...job,
            positions: [
              {
                ...job.positions[0]!,
                highlights: ['Cut the checkout time by half.', 'Built https://shop.example.com for a shop.']
              }
            ]
          }
        ],
        projects: [
          { title: 'Corner Shop', role: 'Developer', link: 'https://shop.example.com', skills: [], client: true }
        ]
      },
      text
    );
    expect(items(config, 'projects')).toEqual([
      expect.objectContaining({ title: 'Corner Shop', link: 'https://shop.example.com', client: true })
    ]);
    const positions = (items(config, 'experience')[0] as { positions: { highlights: string[] }[] }).positions;
    expect(positions[0]!.highlights).toEqual(['Cut the checkout time by half.']);
  });
});

describe('the missing list', () => {
  it('names what the CV did not have, each with the path of its field', async () => {
    const { config } = await built();
    expect(missing(config).map((m) => [m.id, m.path])).toEqual([
      ['missing-photo', 'profile.avatar'],
      ['site-url', 'site.url'],
      ['project-link:projects:1', 'sections[6].content.items[1].link'],
      ['missing-section:clients', 'sections[5].content'],
      ['missing-section:ai-demos', 'sections[8].content']
    ]);
    // A suggestion with a Fix stays under Suggestions, where its button is.
    expect(missing({ ...config, site: { ...config.site, description: '' } }).map((m) => m.id)).toEqual(ids(config));
    expect(missing(config).some((m) => 'skill' in m && m.skill)).toBe(false);
    // The sections the fill added sit above Contact.
    expect(config.sections.map((s) => s.kind).slice(-4)).toEqual(['stats', 'services', 'custom', 'contact']);
    expect(missing(config).find((m) => m.id === 'missing-section:clients')!.message).toBe(
      '"Clients" is hidden and empty. Add your own and show it, or remove it.'
    );
  });

  it('an item goes when its field is filled or changed, and the others stay', async () => {
    const { config } = await built();
    const rest = (c: PortfolioConfig, gone: string) => {
      expect(ids(c)).toEqual(ids(config).filter((id) => id !== gone));
      return c;
    };
    rest({ ...config, site: { ...config.site, url: 'https://hassaan.example.com' } }, 'site-url');
    rest(setProfile(config, { avatar: { asset: 'builtin:pixel-dev' } }), 'missing-photo');
    const projects = section(config, 'projects');
    const linked = (projects.content as { items: object[] }).items.map((p, i) =>
      i === 1 ? { ...p, link: 'https://night.example.com' } : p
    );
    rest(updateSection(config, 'projects', { content: { items: linked } }), 'project-link:projects:1');
    // A hidden, empty section: filled, or removed.
    const place = { name: 'Example City', lat: 0, lon: 0, description: '' };
    const clients = section(config, 'clients').content as object;
    rest(updateSection(config, 'clients', { content: { ...clients, places: [place] } }), 'missing-section:clients');
    rest(removeSection(config, 'ai-demos'), 'missing-section:ai-demos');
    // It is made from the config alone: the same config, read again, gives the same list.
    expect(ids(JSON.parse(JSON.stringify(config)) as PortfolioConfig)).toEqual(ids(config));
  });

  it('lists an empty profile, sample text and the sample items of a new section', () => {
    const bare = setProfile(demoConfig, { headline: '', location: '', email: undefined, bio: [], socials: [] });
    expect(ids(bare)).toEqual(expect.arrayContaining(['missing-photo', 'missing-headline', 'missing-location']));
    expect(ids(bare)).toEqual(expect.arrayContaining(['bio-empty', 'contact-none', 'demo-names:experience']));
    expect(ids(bare)).not.toContain('missing-email');
    expect(ids(setProfile(bare, { email: 'hassaan@example.com' }))).toContain('missing-links');
    const mail = { kind: 'email' as const, handle: 'hassaan@example.com', href: 'mailto:hassaan@example.com' };
    expect(ids(setProfile(bare, { socials: [mail] }))).toEqual(
      expect.arrayContaining(['missing-email', 'missing-links'])
    );
    const added: PortfolioConfig = {
      ...demoConfig,
      sections: [
        ...demoConfig.sections,
        {
          id: 'stats',
          kind: 'stats',
          variant: 'classic',
          enabled: true,
          content: {
            items: [
              { label: 'Years of work', number: 8 },
              { label: 'Projects shipped', number: 40, suffix: '+' },
              { label: 'Happy clients', number: 25 },
              { label: 'Repeat clients', number: 90, suffix: '%' }
            ]
          }
        }
      ]
    };
    expect(ids(added)).toContain('missing-sample:stats');
    // It opens the first field with the sample text, not the section's heading.
    const at = added.sections.length - 1;
    expect(missing(added).find((m) => m.id === 'missing-sample:stats')?.path).toBe(
      `sections[${at}].content.items[0].label`
    );
  });
});

describe('the missing list and hidden sections', () => {
  it('names only what the fill emptied and hid, and still does after the config is read again', async () => {
    const { config } = await built();
    const read = parseConfig(JSON.parse(JSON.stringify(config)));
    if (!read.ok) throw new Error('the config does not load');
    expect(ids(read.config)).toEqual(ids(config));
  });

  it('not a section the person emptied in another way and hid', () => {
    const own: PortfolioConfig = {
      ...demoConfig,
      sections: [
        ...demoConfig.sections,
        { id: 'notes', kind: 'custom', variant: 'classic', enabled: false, content: { text: '', buttons: [] } },
        { id: 'numbers', kind: 'stats', variant: 'classic', enabled: false, content: registry.stats!.defaults }
      ]
    };
    expect(ids(own)).not.toContain('missing-section:notes');
    expect(ids(own)).not.toContain('missing-section:numbers');
  });
});
