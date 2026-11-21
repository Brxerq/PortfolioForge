import { readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { demoConfig } from '@portfolioforge/demo-data';
import type { PortfolioConfig, SectionKind } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import { applyCv } from '../ai/cv';
import { setProfile } from '../history';
import { fill, MESSAGES } from '../i18n';
import { labelFor } from '../labels';
import { findField, stepFor } from './go';
import { checks, combine, FIX_SKILLS, localScore, suggestions } from './index';

// While `on`, the light palette's text is its background colour: a palette under AA.
const lowContrast = vi.hoisted(() => ({ on: false }));
vi.mock('@portfolioforge/engine', async (importOriginal) => {
  const real = await importOriginal<typeof import('@portfolioforge/engine')>();
  return {
    ...real,
    resolvePalette: (...args: Parameters<typeof real.resolvePalette>) => {
      const p = real.resolvePalette(...args);
      return lowContrast.on ? { ...p, light: { ...p.light, fg: p.light.bg } } : p;
    }
  };
});

const ids = (c: PortfolioConfig, check: string) =>
  suggestions(c)
    .filter((s) => s.check === check)
    .map((s) => s.id);
const withSection = (c: PortfolioConfig, id: string, content: unknown): PortfolioConfig => ({
  ...c,
  sections: c.sections.map((s) => (s.id === id ? { ...s, content } : s))
});
const projectsAt = demoConfig.sections.findIndex((s) => s.id === 'projects');
const demoProjects = demoConfig.sections[projectsAt]!.content as { items: Record<string, unknown>[] };
const withPicture = (c: PortfolioConfig, alt: string): PortfolioConfig => ({
  ...c,
  profile: { ...c.profile, avatar: { asset: 'me' } },
  assets: { me: { path: 'uploads/me.webp', width: 10, height: 10, alt, decorative: false, bytes: 10 } }
});
/** The demo sections whose text is sample text (`demo-content` lists them, on the demo too). */
const SAMPLE_SECTIONS = [
  'about',
  'experience',
  'clients',
  'projects',
  'open-source',
  'ai-demos',
  'education',
  'testimonials'
];
/** The config with its own bio and the sample sections hidden: no sample text left. */
const withoutSamples = (c: PortfolioConfig): PortfolioConfig => ({
  ...setProfile(c, {
    bio: ['I build web apps for small teams, from the database to the page.', 'I like plain tools and short meetings.']
  }),
  sections: c.sections.map((s) => (SAMPLE_SECTIONS.includes(s.id) ? { ...s, enabled: false } : s))
});
const look = (c: PortfolioConfig, patch: Partial<PortfolioConfig['look']>): PortfolioConfig => ({
  ...c,
  look: { ...c.look, ...patch }
});

describe('the check registry', () => {
  it('lists one entry per file in checks/, with unique ids and a category', () => {
    const files = readdirSync(path.join(import.meta.dirname, 'checks'))
      .filter((f) => !/\.test\.ts$/.test(f))
      .map((f) => f.replace(/\.ts$/, ''));
    expect(checks.map((c) => c.id).sort()).toEqual(files.sort());
    for (const c of checks) expect(['content', 'seo', 'accessibility', 'design']).toContain(c.category);
  });

  it('on the demo, finds only what the demo leaves out on purpose, and its sample text', () => {
    // The demo has no web address, no uploads (so no social image or favicon), and one project with no link.
    const other = suggestions(demoConfig).filter((s) => s.check !== 'demo-content');
    expect(other.map((s) => s.id)).toEqual(['site-url', 'seo-share-image', `project-link:projects:3`, 'seo-favicon']);
    expect(ids(demoConfig, 'demo-content')).toEqual(['demo-bio', ...SAMPLE_SECTIONS.map((id) => `demo-names:${id}`)]);
    expect(ids(withoutSamples(demoConfig), 'demo-content')).toEqual([]);
  });

  it('every suggestion has a weight from 1 to 5, a path, a unique id, and names only a known fix skill', () => {
    const bad = withPicture(setProfile(demoConfig, { bio: [], email: undefined, socials: [] }), '');
    const list = suggestions(bad);
    expect(new Set(list.map((s) => s.id)).size).toBe(list.length);
    for (const s of list) {
      expect(s.weight).toBeGreaterThanOrEqual(1);
      expect(s.weight).toBeLessThanOrEqual(5);
      expect(s.path).toBeTruthy();
      if (s.skill) expect(FIX_SKILLS).toContain(s.skill);
    }
  });
});

describe('each check', () => {
  it('problems: what validate refuses, but not missing alt text (alt-text names that)', () => {
    expect(ids({ ...demoConfig, site: { ...demoConfig.site, title: '' } }, 'problems')).toEqual([
      'problem:site.title:Required'
    ]);
    expect(ids(withPicture(demoConfig, ''), 'problems')).toEqual([]);
  });

  it('demo-content: marks put on sample text do not make it the person’s own', () => {
    const own = withoutSamples(demoConfig);
    expect(ids(own, 'demo-content')).toEqual([]);
    const bio = demoConfig.profile.bio.with(0, demoConfig.profile.bio[0]!.replace('**fast,', '**==fast==,'));
    expect(ids(setProfile(own, { bio }), 'demo-content')).toEqual(['demo-bio']);
    const experience = demoConfig.sections.find((s) => s.kind === 'experience')!;
    const items = (experience.content as { items: { company: string }[] }).items;
    const marked = { ...experience, content: { items: items.map((i) => ({ ...i, company: `**${i.company}**` })) } };
    const config = { ...demoConfig, sections: demoConfig.sections.map((s) => (s === experience ? marked : s)) };
    expect(ids(config, 'demo-content')).toEqual(ids(demoConfig, 'demo-content'));
  });

  it('demo-content: the demo person’s links, title and testimonials are listed on the page of someone else', () => {
    const other = setProfile(demoConfig, { name: 'Sam Example' });
    // A real person may be called Hassaan: the name alone is never sample text, and it hides no sample text.
    expect(ids(setProfile(withoutSamples(demoConfig), { name: 'Hassaan' }), 'demo-content')).toEqual([]);
    expect(ids(other, 'demo-content')).toEqual([
      // Heaviest first.
      'demo-bio',
      'demo-names:about',
      'demo-names:experience',
      'demo-names:clients',
      'demo-names:projects',
      'demo-names:open-source',
      'demo-names:ai-demos',
      'demo-names:education',
      'demo-socials',
      'demo-hero-links:hero',
      'demo-testimonials:testimonials',
      'demo-site-title',
      'demo-site-description',
      'demo-flip-headlines'
    ]);
    const testimonials = demoConfig.sections.findIndex((s) => s.kind === 'testimonials');
    expect(suggestions(other).find((s) => s.id === 'demo-testimonials:testimonials')).toMatchObject({
      message: 'Replace or remove the sample testimonials.',
      path: `sections[${testimonials}].content.items`
    });
    // Once changed, nothing is left to list. A flip headline that is the headline is the person's own, and a
    // description without the demo name is too.
    const own: PortfolioConfig = {
      ...setProfile(other, {
        flipHeadlines: [demoConfig.profile.headline],
        bio: ['I build web apps for small teams.'],
        socials: [{ kind: 'github', handle: 'sam', href: 'https://github.com/sam' }]
      }),
      site: { ...demoConfig.site, title: 'Sam Example - Developer', description: 'I build web apps.' },
      sections: demoConfig.sections.map((s) =>
        ['hero', ...SAMPLE_SECTIONS].includes(s.id) ? { ...s, enabled: false } : s
      )
    };
    expect(ids(own, 'demo-content')).toEqual([]);
  });

  it('demo-content: only whole demo company names and exact demo sentences count as sample text', () => {
    const bio = (...lines: string[]) => ids(setProfile(withoutSamples(demoConfig), { bio: lines }), 'demo-content');
    for (const own of ['I worked at Acme Laboratories.', 'I worked at Northwind.', 'I build fast web apps.'])
      expect(bio(own)).toEqual([]);
    expect(bio('I worked at Acme Labs.')).toEqual(['demo-bio']);
    expect(bio('Hi.', demoConfig.profile.bio[0]!)).toEqual(['demo-bio']);
  });

  it('demo-content after a CV fill lists only what the CV could not replace', () => {
    const next = applyCv(demoConfig, {
      profile: { name: 'Sam Example', headline: 'Pipe welder', bio: ['I weld pipes.'], email: 'sam@example.com' },
      experience: [],
      education: [],
      certifications: [],
      skills: [],
      projects: [],
      socials: [{ kind: 'github', handle: 'sam', href: 'https://github.com/sam' }]
    });
    // Linkedin, x and the website stay from the demo, and so do the testimonials. The hero's Email me follows the CV email.
    // The CV had no jobs or projects, so the sample ones stay and are listed, each at its first sample name.
    expect(ids(next, 'demo-content')).toEqual([
      'demo-names:about',
      'demo-names:experience',
      'demo-names:clients',
      'demo-names:projects',
      'demo-names:open-source',
      'demo-names:ai-demos',
      'demo-names:education',
      'demo-socials',
      'demo-testimonials:testimonials'
    ]);
    expect(suggestions(next).find((s) => s.id === 'demo-names:about')).toMatchObject({
      message: 'Overview: replace the sample text, which names Acme Labs.',
      path: `sections[${demoConfig.sections.findIndex((s) => s.id === 'about')}].content.items[0].at.label`
    });
    // With jobs from the CV, the About lines name them, not the sample jobs.
    const job = {
      company: 'Example Co',
      current: true,
      side: false,
      positions: [{ title: 'Welder', start: '2024', highlights: [], skills: [] }]
    };
    const withJobs = applyCv(next, {
      profile: {},
      experience: [job],
      education: [],
      certifications: [],
      skills: [],
      projects: []
    });
    // The line about the sample's fifth job has no new job to point at, so it is still listed.
    expect(suggestions(withJobs).find((s) => s.id === 'demo-names:about')?.message).toBe(
      'Overview: replace the sample text, which names Initech Studio.'
    );
    expect(ids(withJobs, 'demo-content')).not.toContain('demo-names:experience');
  });

  it('bio: empty or short', () => {
    expect(ids(setProfile(demoConfig, { bio: [' '] }), 'bio')).toEqual(['bio-empty']);
    expect(ids(setProfile(demoConfig, { bio: ['Hi, I am Hassaan.'] }), 'bio')).toEqual(['bio-short']);
  });

  it('contact: no email and no social link', () => {
    expect(ids(setProfile(demoConfig, { email: undefined, socials: [] }), 'contact')).toEqual(['contact-none']);
    expect(ids(setProfile(demoConfig, { socials: [] }), 'contact')).toEqual([]);
  });

  it('empty-sections: a shown section with an empty list, but not a hidden one', () => {
    const empty = withSection(demoConfig, 'projects', { items: [] });
    expect(ids(empty, 'empty-sections')).toEqual(['empty-section:projects']);
    const hidden = { ...empty, sections: empty.sections.map((s) => ({ ...s, enabled: s.id !== 'projects' })) };
    expect(ids(hidden, 'empty-sections')).toEqual([]);
  });

  it('projects: no description, no link', () => {
    const items = demoProjects.items.map((p, i) => (i === 0 ? { ...p, description: undefined } : p));
    expect(ids(withSection(demoConfig, 'projects', { items }), 'projects')).toEqual([
      'project-description:projects:0',
      'project-link:projects:3'
    ]);
    const linked = demoProjects.items.map((p) => ({ ...p, link: 'https://example.com' }));
    expect(ids(withSection(demoConfig, 'projects', { items: linked }), 'projects')).toEqual([]);
  });

  it('seo and site-url: missing or short fields', () => {
    const full = {
      ...demoConfig,
      site: {
        ...demoConfig.site,
        url: 'https://example.com',
        ogImage: { asset: 'builtin:pixel-dev' },
        favicon: { asset: 'builtin:pixel-dev' }
      }
    };
    expect(ids(full, 'seo')).toEqual([]);
    expect(ids(full, 'site-url')).toEqual([]);
    expect(ids({ ...full, site: { ...full.site, description: 'A site.' } }, 'seo')).toEqual(['seo-description-short']);
    expect(ids({ ...full, site: { ...full.site, description: '' } }, 'seo')).toEqual(['seo-description']);
  });

  it('alt-text: an upload with no alt text, at the field that shows it; not a decorative one', () => {
    const found = suggestions(withPicture(demoConfig, '')).filter((s) => s.check === 'alt-text');
    expect(found.map((s) => [s.id, s.path])).toEqual([['alt-text:me', 'profile.avatar']]);
    const decorative = withPicture(demoConfig, '');
    decorative.assets.me!.decorative = true;
    expect(ids(decorative, 'alt-text')).toEqual([]);
  });

  it('contrast: own colours whose text falls under AA', () => {
    // The theme now moves text all the way to black or white, so own colours always pass: a palette is faked.
    const grey = look(demoConfig, { palette: { kind: 'custom', base: '#000000', accent: '#777777' } });
    expect(ids(grey, 'contrast')).toEqual([]);
    lowContrast.on = true;
    try {
      expect(ids(grey, 'contrast')).toEqual(['contrast-palette']);
    } finally {
      lowContrast.on = false;
    }
    expect(
      ids(look(demoConfig, { palette: { kind: 'custom', base: '#2d6a4f', accent: '#e76f51' } }), 'contrast')
    ).toEqual([]);
  });

  it('seo-title: a short title, but not a blank one (problems has that)', () => {
    const titled = (title: string) => ({ ...demoConfig, site: { ...demoConfig.site, title } });
    expect(ids(titled('Hi'), 'seo')).toContain('seo-title');
    expect(ids(titled(''), 'seo')).not.toContain('seo-title');
    expect(ids(titled(''), 'problems')).toEqual(['problem:site.title:Required']);
  });

  it('empty-sections: no kind fires on its defaults unless they hold no text and no item', () => {
    const fired = Object.entries(registry)
      .filter(([kind, def]) => {
        const c: PortfolioConfig = {
          ...demoConfig,
          sections: [{ id: 'one', kind: kind as SectionKind, variant: 'classic', enabled: true, content: def.defaults }]
        };
        return ids(c, 'empty-sections').length > 0;
      })
      .map(([kind]) => kind)
      .sort();
    // These start with empty lists and nothing else: a new one is empty until it is filled in.
    expect(fired).toEqual(['education', 'experience', 'open-source', 'projects', 'showcase', 'skills', 'testimonials']);
  });

  it('alt-text: a picture used in a hidden and a shown section jumps to the shown one', () => {
    const gallery = (id: string, enabled: boolean) => ({
      id,
      kind: 'gallery' as const,
      variant: 'classic',
      enabled,
      content: { layout: 'grid', items: [{ image: { asset: 'me' } }] }
    });
    const c = withPicture(demoConfig, '');
    const both = { ...c, profile: demoConfig.profile, sections: [gallery('off', false), gallery('on', true)] };
    expect(suggestions(both).find((s) => s.check === 'alt-text')?.path).toBe('sections[1].content.items[0].image');
  });

  it('a check that throws becomes a suggestion, not a blank screen', () => {
    const broken = { ...demoConfig, profile: { ...demoConfig.profile, bio: null } } as unknown as PortfolioConfig;
    expect(ids(broken, 'bio')).toEqual(['check-failed:bio']);
  });
});

describe('the score', () => {
  const bad = withPicture(
    withSection(setProfile(demoConfig, { bio: [], email: undefined, socials: [] }), 'projects', { items: [] }),
    ''
  );

  it('is the same for the same config, also after a JSON round trip', () => {
    for (const c of [demoConfig, bad]) {
      expect(localScore(c)).toEqual(localScore(c));
      expect(localScore(JSON.parse(JSON.stringify(c)) as PortfolioConfig)).toEqual(localScore(c));
    }
  });

  it('stays from 0 to 100, also with every category full of suggestions', () => {
    const awful = { ...bad, site: { ...bad.site, title: '', description: '' } };
    for (const c of [demoConfig, bad, awful]) {
      const s = localScore(c);
      for (const n of [s.total, ...Object.values(s.categories)]) {
        expect(n).toBeGreaterThanOrEqual(0);
        expect(n).toBeLessThanOrEqual(100);
      }
    }
    expect(localScore(awful).total).toBeLessThan(localScore(demoConfig).total);
  });

  it('goes up after a fix: alt text added', () => {
    const before = localScore(withPicture(demoConfig, ''));
    const after = localScore(withPicture(demoConfig, 'Hassaan at a desk'));
    expect(after.total).toBeGreaterThan(before.total);
    expect(after.categories.accessibility).toBeGreaterThan(before.categories.accessibility);
  });

  it('is 100 with nothing to suggest, and never falls when a suggestion goes', () => {
    const base = withoutSamples(demoConfig);
    const fixed = {
      ...base,
      site: {
        ...base.site,
        url: 'https://example.com',
        ogImage: { asset: 'builtin:pixel-dev' },
        favicon: { asset: 'builtin:pixel-dev' }
      }
    };
    const clean = withSection(fixed, 'projects', {
      items: demoProjects.items.map((p) => ({ ...p, link: 'https://example.com' }))
    });
    expect(localScore(clean)).toMatchObject({ total: 100, suggestions: [] });
    // Fix the demo's suggestions one at a time: the score never falls.
    const steps = [demoConfig, base, { ...base, site: { ...base.site, url: 'https://example.com' } }, fixed, clean];
    const totals = steps.map((c) => localScore(c).total);
    expect([...totals].sort((a, b) => a - b)).toEqual(totals);
  });

  it('does not fall when the last parse problem is fixed and render problems show', () => {
    const unknownLayout = {
      ...demoConfig,
      sections: demoConfig.sections.map((x, i) => (i < 2 ? { ...x, variant: 'nope' } : x))
    };
    const both = { ...unknownLayout, site: { ...unknownLayout.site, title: '' } };
    expect(localScore(unknownLayout).total).toBeGreaterThanOrEqual(localScore(both).total);
  });

  it('combine gives the local score while there is no AI review', () => {
    const local = localScore(demoConfig);
    expect(combine(local)).toBe(local);
    expect(local.ai).toBe(false);
  });
});

describe('a jump to a field', () => {
  it('finds the step and the path inside its form', () => {
    expect(stepFor(demoConfig, 'profile.bio')).toEqual({ at: { step: 'profile' }, field: 'bio' });
    expect(stepFor(demoConfig, 'site.url')).toEqual({ at: { step: 'site' }, field: 'url' });
    expect(stepFor(demoConfig, `sections[${projectsAt}].content.items[3].link`)).toEqual({
      at: { step: 'section', id: 'projects' },
      field: 'items[3].link'
    });
    expect(stepFor(demoConfig, `sections[${projectsAt}].content`)).toEqual({
      at: { step: 'section', id: 'projects' },
      field: ''
    });
    expect(stepFor(demoConfig, 'look.colors.button')).toEqual({ at: { step: 'design' }, field: '' });
    expect(stepFor(demoConfig, 'sections[0].variant')).toEqual({
      at: { step: 'section', id: 'hero' },
      field: '@variant'
    });
    expect(stepFor(demoConfig, 'profile.avatar.asset')).toEqual({ at: { step: 'profile' }, field: 'avatar' });
    expect(stepFor(demoConfig, 'assets.me.alt')).toBeNull();
    expect(stepFor(demoConfig, '(root)')).toBeNull();
  });
});

describe('a jump to a field in another language', () => {
  // Just enough of the DOM for labels: each control sits inside its label, as TextField draws it.
  const control = (name: string) => ({ name, closest: () => null });
  const label = (text: string) => {
    const c = control(text);
    return { htmlFor: '', childNodes: [{ textContent: text }], querySelector: () => c, control: c };
  };
  const editor = (texts: string[]) => {
    const labels = texts.map(label);
    return { labels, root: { querySelectorAll: () => labels } as unknown as HTMLElement };
  };

  for (const lang of ['es', 'de'] as const) {
    it(`finds the section's own fields and a form field by the ${lang} labels`, () => {
      const m = MESSAGES[lang];
      const { root, labels } = editor([m.section.layout, m.section.title, labelFor('bio', m)]);
      const at = (path: string) => findField(root, stepFor(demoConfig, path)!.field, m);
      expect(at('sections[0].variant')).toBe(labels[0]!.control);
      expect(at('sections[0].title')).toBe(labels[1]!.control);
      expect(at('profile.bio')).toBe(labels[2]!.control);
      // The English labels are not there: the jump reads the language the editor is drawn in.
      expect(findField(editor([MESSAGES.en.section.title]).root, '@title', m)).toBeNull();
    });
  }

  it("ends the hero's button legend with its number in every language: the jump finds a button by it", () => {
    for (const [lang, m] of Object.entries(MESSAGES))
      expect([lang, m.hero.button]).toEqual([lang, expect.stringMatching(/ \{n\}$/)]);
  });

  // The hero editor (components/hero-editor.tsx) draws these: legend `hero.button`, field labels by `labelFor`.
  it("finds the hero's button by its number, and not a numbered group nested inside it (Arabic)", () => {
    const m = MESSAGES.ar;
    const link = label(labelFor('href', m));
    const group = (legend: string, labels: unknown[], children: unknown[] = []) => ({
      tagName: 'FIELDSET',
      classList: { contains: (c: string) => c === 'pf-group' },
      children,
      querySelector: (sel: string) =>
        sel === ':scope > legend' ? { textContent: legend } : sel.startsWith('input') ? link.control : null,
      querySelectorAll: () => labels
    });
    // "Tag 2" sits inside "Button 1": it must not count as the second button.
    const box = { children: [group(fill(m.hero.button, { n: 1 }), [link], [group('Tag 2', [])])] };
    const root = {
      querySelector: (sel: string) => (sel === "[data-pf-list='ctas']" ? box : null),
      querySelectorAll: () => []
    } as unknown as HTMLElement;
    const g = globalThis as { CSS?: unknown };
    const had = g.CSS;
    g.CSS = { escape: (s: string) => s };
    try {
      const at = (path: string) => findField(root, stepFor(demoConfig, path)!.field, m);
      expect(at('sections[0].content.ctas[0].href')).toBe(link.control);
      expect(at('sections[0].content.ctas[1].href')).toBeNull();
    } finally {
      g.CSS = had;
    }
  });
});
