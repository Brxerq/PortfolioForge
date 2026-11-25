import { z } from 'zod';
import { demoConfig, demoProfile, demoSiteExtras } from '@portfolioforge/demo-data';
import { plain, Profile, type PortfolioConfig } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import { cvLinks } from '../cv/links';
import { addSection, moveSection, updateSection } from '../history';
import { record } from '../score/walk';
import { proposeValue, type Proposed } from './propose';
import { CV_MAX, fence, RULES, type Ask } from './types';

// "Fill from my CV": what is asked for, and how the reply goes into the config.

const CV_KINDS = [
  'about',
  'experience',
  'education',
  'skills',
  'projects',
  'testimonials',
  'open-source',
  'stats',
  'services'
] as const;
type CvKind = (typeof CV_KINDS)[number];

type ItemList = z.ZodObject<{ items: z.ZodArray<z.ZodObject> }>;
/**
 * A kind's item list without the fields a CV cannot fill: pictures, and the ids this file writes itself.
 * List sizes are checked later, by `check` on the whole config.
 */
const cvItems = (kind: CvKind, drop: string[]): z.ZodType<Record<string, unknown>[]> => {
  const list = (registry[kind]!.schema as ItemList).shape.items;
  return z.array(list.element.omit(Object.fromEntries(drop.map((k) => [k, true])) as never));
};

/**
 * What "Fill from my CV" asks the AI for. Every list may be empty; every profile field may be left out.
 * The hero draws the profile's name and headline. Certificates go into the education section, where the
 * demo and the site keep them. `about` came later, so it may be left out; its lines are icon and text only,
 * to keep the schema within what the providers take (16 optional fields). The lists after `projects` are full
 * for the same reason: each is required (empty when the CV has nothing) and its items have required fields only.
 * Publications have no kind of their own: they become a text section (`publicationsText`).
 */
export const CvFill = z.strictObject({
  profile: Profile.pick({ name: true, headline: true, bio: true, location: true, email: true }).partial(),
  about: cvItems('about', ['at']).optional(),
  experience: cvItems('experience', ['id', 'logo']),
  education: cvItems('education', ['logo']),
  certifications: (registry.education!.schema as z.ZodObject).shape.certifications as z.ZodType<unknown[]>,
  skills: cvItems('skills', []),
  projects: cvItems('projects', ['id', 'logo', 'cover', 'gallery', 'category']),
  testimonials: cvItems('testimonials', []),
  openSource: cvItems('open-source', ['page']),
  // The unit is its own field, so it never ends up in the label ("Error cut (%)"). Required, "" for none, to keep
  // within the providers' 16 optional fields; an empty one is dropped on the page.
  stats: z.array(
    ((registry.stats!.schema as ItemList).shape.items.element as z.ZodObject).extend({ suffix: z.string().max(8) })
  ) as z.ZodType<Record<string, unknown>[]>,
  services: cvItems('services', ['icon', 'price', 'link']),
  publications: z
    .array(z.strictObject({ title: z.string().min(1).max(160), by: z.string().max(120), date: z.string().max(20) }))
    .max(20)
});
export type CvFill = z.infer<typeof CvFill>;
/** A checked reply with the links found in the CV text itself (`cvLinks`), never by the AI. */
export type CvFound = CvFill & {
  socials: Profile['socials'];
  /** Take the demo person's content the CV has nothing for off the page (`clearDemo`). */
  sample?: boolean;
};

/** The parts of a CV fill the person can take or leave, as the screen names them. */
export const CV_PARTS = {
  profile: 'Profile',
  socials: 'Links',
  phone: 'Phone number',
  about: 'About',
  experience: 'Experience',
  education: 'Education',
  certifications: 'Certificates',
  skills: 'Skills',
  projects: 'Projects',
  testimonials: 'Testimonials',
  openSource: 'Open source',
  stats: 'Numbers',
  services: 'Services',
  publications: 'Publications',
  sample: 'Remove the sample content'
} as const;
export type CvPart = keyof typeof CV_PARTS;
/** Parts left out until the person ticks them: a phone number is private, so it goes on the page only by choice. */
export const CV_PARTS_OFF: readonly CvPart[] = ['phone'];
/** The part a found link belongs to. */
const linkPart = (s: Profile['socials'][number]): CvPart => (s.kind === 'phone' ? 'phone' : 'socials');

/** The profile fields a fill has, without an empty bio: an empty list means the CV had nothing for it. */
const profileOf = ({ profile }: Pick<CvFill, 'profile'>): CvFill['profile'] => {
  const { bio, ...rest } = profile;
  return bio?.length ? { ...rest, bio } : rest;
};

/** The parts the reply has something for, in the order of `CV_PARTS`. */
export function cvParts(fill: CvFound): CvPart[] {
  const has: Record<CvPart, boolean> = {
    profile: Object.keys(profileOf(fill)).length > 0,
    socials: fill.socials.some((s) => linkPart(s) === 'socials'),
    phone: fill.socials.some((s) => linkPart(s) === 'phone'),
    about: !!fill.about?.length,
    experience: fill.experience.length > 0,
    education: fill.education.length > 0,
    certifications: fill.certifications.length > 0,
    skills: fill.skills.length > 0,
    projects: fill.projects.length > 0,
    testimonials: fill.testimonials.length > 0,
    openSource: fill.openSource.length > 0,
    stats: fill.stats.length > 0,
    services: fill.services.length > 0,
    publications: fill.publications.length > 0,
    sample: !!fill.sample
  };
  return (Object.keys(CV_PARTS) as CvPart[]).filter((p) => has[p]);
}

/** The fill with only `parts`; the others are left empty, so `applyCv` does not touch them. */
export function pickCv(fill: CvFound, parts: CvPart[]): CvFound {
  const take = new Set(parts);
  const list = <T>(part: CvPart, items: T[] | undefined): T[] => (take.has(part) && items) || [];
  return {
    profile: take.has('profile') ? profileOf(fill) : {},
    socials: fill.socials.filter((s) => take.has(linkPart(s))),
    about: list('about', fill.about),
    experience: list('experience', fill.experience),
    education: list('education', fill.education),
    certifications: list('certifications', fill.certifications),
    skills: list('skills', fill.skills),
    projects: list('projects', fill.projects),
    testimonials: list('testimonials', fill.testimonials),
    openSource: list('openSource', fill.openSource),
    stats: list('stats', fill.stats),
    services: list('services', fill.services),
    publications: list('publications', fill.publications),
    sample: take.has('sample') && !!fill.sample
  };
}
/** `Acme Labs` to `acme-labs`, unique in `taken`, starting with a letter. */
function slug(text: string, taken: Set<string>): string {
  const base =
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^[^a-z]+|-+$/g, '')
      .slice(0, 36)
      .replace(/-+$/, '') || 'item';
  let id = base;
  for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
  taken.add(id);
  return id;
}

type Later = 'testimonials' | 'openSource' | 'stats' | 'services' | 'publications';
/** What `applyCv` takes: a reply, where the lists added later may be left out (nothing found). */
type Fill = Omit<CvFill, Later> & Partial<Pick<CvFill, Later>> & { socials?: Profile['socials']; sample?: boolean };

/**
 * Puts a checked CV reply into the config: the profile fields and links it has, and each list into the first
 * section of its kind (or a new section), which is then shown. An empty list changes nothing. A new headline drops
 * the rotating headlines; a new name and headline give the site title (and the bio its description); an About link
 * to an item that is gone loses its link. With `sample`, the demo person's content the CV has nothing for goes too
 * (`clearDemo`). The caller runs `check` on the result.
 */
export function applyCv(config: PortfolioConfig, fill: Fill): PortfolioConfig {
  const wrote = new Set<string>();
  const next = fillCv(config, fill, wrote);
  return fill.sample ? clearDemo(next, wrote, fill) : next;
}

/** The fill itself. `wrote` gets `<section id>.<key>` for each list the CV gave. */
function fillCv(config: PortfolioConfig, fill: Fill, wrote: Set<string>): PortfolioConfig {
  // Item ids are page anchors too, so they also stay clear of the section ids.
  const ids = new Set(config.sections.map((s) => s.id));
  const withIds = (items: Record<string, unknown>[], name: string) =>
    items.map((item) => ({ id: slug(String(item[name]), ids), ...item }));
  // The About section draws the place and the email from the profile itself: a line that says them again goes.
  const shown = [fill.profile.location ?? config.profile.location, fill.profile.email ?? config.profile.email]
    .filter((s): s is string => !!s?.trim())
    .map((s) => s.trim().toLowerCase());
  const about = (fill.about ?? []).filter((i) => !shown.some((s) => plain(String(i.text)).toLowerCase().includes(s)));
  const lists: Record<CvKind, Record<string, unknown[]>> = {
    about: { items: about },
    experience: { items: withIds(fill.experience, 'company') },
    education: { items: fill.education, certifications: fill.certifications },
    skills: { items: fill.skills },
    projects: { items: withIds(fill.projects, 'title') },
    testimonials: { items: fill.testimonials ?? [] },
    'open-source': { items: fill.openSource ?? [] },
    stats: { items: (fill.stats ?? []).map(({ suffix, ...stat }) => (suffix ? { ...stat, suffix } : stat)) },
    services: { items: fill.services ?? [] }
  };
  // Links merge by kind: a kind the CV gives replaces the link of that kind (the diff shows it, the person can
  // Reject), and the email link follows the CV's email. Other links stay. A kind the CV has two or more different
  // links of does not say which is the person's: the person's own stays, and the first is added only when they
  // have none of that kind. An email found only in the text can be a reference's or an employer's, so it never
  // becomes the email link.
  const fromCv = new Map<string, Profile['socials'][number]>();
  const many = new Set<string>();
  for (const s of fill.socials ?? [])
    if (s.kind === 'email') continue;
    else if (fromCv.has(s.kind)) many.add(s.kind);
    else fromCv.set(s.kind, s);
  const email = fill.profile.email;
  if (email) fromCv.set('email', { kind: 'email', handle: email.slice(0, 120), href: `mailto:${email}` });
  // The demo person's link is not the person's own: with "Remove the sample content" it would go, leaving none.
  const demo = new Set<string>(fill.sample ? demoProfile.socials.map((s) => s.href) : []);
  const kept = config.profile.socials.map((s) =>
    many.has(s.kind) && !demo.has(s.href) ? s : (fromCv.get(s.kind) ?? s)
  );
  const added = [...fromCv.values()].filter((s) => !config.profile.socials.some((h) => h.kind === s.kind));
  const relinked = added.length || kept.some((s, i) => s !== config.profile.socials[i]);
  const socials = relinked ? { socials: [...kept, ...added].slice(0, 20) } : {};
  const found = profileOf(fill);
  const profile: PortfolioConfig['profile'] = { ...config.profile, ...found, ...socials };
  // The rotating headlines were written for the old headline: none come from the CV, so none stay.
  if (found.headline) delete profile.flipHeadlines;
  // The short name was the old person's.
  if (found.name && found.name !== config.profile.name) delete profile.shortName;
  // The site's title and description named the old person; the same shape as the demo, from the CV only.
  // Without a bio, a description that names the old person gets the title: no other text is made up.
  const title = `${found.name} - ${found.headline}`.slice(0, 120);
  const oldName = config.profile.name.trim().toLowerCase();
  const named = !!oldName && config.site.description.toLowerCase().includes(oldName);
  const description = found.bio ? plainText(found.bio.join(' '), 300) : named ? title : undefined;
  const site =
    found.name && found.headline
      ? { ...config.site, title, ...(description !== undefined ? { description } : {}) }
      : config.site;
  let next: PortfolioConfig = { ...config, profile, site };
  for (const kind of CV_KINDS) {
    // A list the CV has nothing for keeps what the section already has.
    const found = Object.entries(lists[kind]).filter(([, list]) => list.length);
    if (!found.length) continue;
    const existing = next.sections.find((s) => s.kind === kind);
    const content = { ...registry[kind]!.defaults, ...(existing?.content as object), ...Object.fromEntries(found) };
    const added = existing
      ? null
      : beforeContact(addSection(next, { kind, variant: Object.keys(registry[kind]!.variants)[0]!, content }));
    // A hidden section the CV fills is shown: the page is built from the CV.
    next = added ? added.config : updateSection(next, existing!.id, { content, enabled: true });
    // The demo's own title ("Live sites") named the demo's items, not the CV's: the kind's name stands instead.
    if (existing?.title && demoConfig.sections.some((d) => d.kind === kind && d.title === existing.title)) {
      const untitled = (s: PortfolioConfig['sections'][number]) => {
        const copy = { ...s };
        delete copy.title;
        return copy;
      };
      next = { ...next, sections: next.sections.map((s) => (s.id === existing.id ? untitled(s) : s)) };
    }
    for (const [key] of found) wrote.add(`${added?.id ?? existing!.id}.${key}`);
  }
  if (fill.publications?.length) {
    // No kind holds a publication without a link and a month, so they are the text of a section of their own.
    const title = CV_PARTS.publications;
    const existing = next.sections.find((s) => s.kind === 'custom' && s.title === title);
    const content = {
      ...registry.custom!.defaults,
      ...(existing?.content as object),
      text: publicationsText(fill.publications)
    };
    const added = existing ? null : beforeContact(addSection(next, { kind: 'custom', variant: 'classic', content }));
    next = updateSection(added?.config ?? next, added?.id ?? existing!.id, { content, title, enabled: true });
  }
  if (!fill.about?.length && fill.experience.length) next = aboutFromJobs(config, next);
  next = unlinkGone(config, next);
  const old = config.profile.email;
  return email && old && email !== old ? relinkEmail(next, `mailto:${old}`, `mailto:${email}`) : next;
}

/** A section the fill adds goes above the contact section, which ends a page. */
function beforeContact(added: { config: PortfolioConfig; id: string }) {
  const contact = added.config.sections.findIndex((s) => s.kind === 'contact');
  const last = added.config.sections.length - 1;
  return contact < 0 ? added : { ...added, config: moveSection(added.config, added.id, contact - last) };
}

/** One paragraph per publication, "**Title**, where, when", as many as the section's text takes. */
function publicationsText(publications: CvFill['publications']): string {
  let text = '';
  for (const p of publications) {
    const line = [`**${p.title.replace(/[*=[\]]/g, '')}**`, p.by, p.date].filter((part) => part.trim()).join(', ');
    if (text.length + line.length + 2 > 3000) break;
    text += (text && '\n\n') + line;
  }
  return text;
}

/** A value as text that is the same for the same content, whatever the order of its keys. */
const stable = (value: unknown): string =>
  JSON.stringify(value, (_key, v: unknown) => {
    const r = record(v);
    return r ? Object.fromEntries(Object.entries(r).sort(([a], [b]) => (a < b ? -1 : 1))) : v;
  });

/** The demo's sections, with the ones the shipped site adds (numbers, certificates, the blog). */
const DEMO_SECTIONS = [...demoConfig.sections, ...demoSiteExtras.sections];

/** A kind's starting content with its lists empty: its own sample posts or numbers would come back on Show. */
const emptyLists = (defaults: unknown) =>
  Object.fromEntries(Object.entries(record(defaults) ?? {}).map(([k, v]) => [k, Array.isArray(v) ? [] : v]));

/** Kinds drawn from the profile: they have no sample content of their own to take away. */
const FROM_PROFILE = new Set(['socials', 'contact']);

/**
 * Takes the demo person's content off a page the CV was put into, so the page is the CV's person only. Demo
 * content is what is still exactly the demo's: a profile field, a link, a list item, a whole section. Not `wrote`
 * (what the CV gave, even where it says the same as the demo) and nothing the person changed. A section left with
 * no list item is emptied and hidden; the missing list (`lib/score/missing.ts`) names it.
 */
function clearDemo(config: PortfolioConfig, wrote: Set<string>, fill: Fill): PortfolioConfig {
  const found = profileOf(fill);
  const profile: PortfolioConfig['profile'] = { ...config.profile };
  if (!found.bio && stable(profile.bio) === stable(demoProfile.bio)) profile.bio = [];
  for (const key of ['location', 'email', 'availability', 'timeZone'] as const)
    if (!(key in found) && profile[key] === demoProfile[key]) delete profile[key];
  if (stable(profile.flipHeadlines) === stable(demoProfile.flipHeadlines)) delete profile.flipHeadlines;
  const fromCv = new Set([...(fill.socials ?? []).map((s) => s.href), found.email && `mailto:${found.email}`]);
  const demoLinks = new Set<string>(demoProfile.socials.map((s) => s.href));
  profile.socials = profile.socials.filter((s) => !demoLinks.has(s.href) || fromCv.has(s.href));
  const site = { ...config.site };
  if (site.description === demoConfig.site.description) site.description = '';
  if (site.title === demoConfig.site.title && !(found.name && found.headline)) site.title = profile.name;
  // The demo person's CV file: a visitor would download someone else's CV.
  if (site.cv?.path === demoSiteExtras.cv.path) delete site.cv;
  let next: PortfolioConfig = { ...config, profile, site };
  const demoMail = `mailto:${demoProfile.email}`;
  for (const s of config.sections) {
    const content = record(s.content);
    if (!content) continue;
    if (s.kind === 'hero') {
      // "Email me" to the demo address: gone with the address, unless the CV has the same one.
      const ctas = Array.isArray(content.ctas) ? content.ctas : [];
      const kept = ctas.filter(
        (c) => (record(c)?.href !== demoMail || fromCv.has(demoMail)) && record(c)?.href !== demoSiteExtras.cta.href
      );
      if (kept.length !== ctas.length) next = updateSection(next, s.id, { content: { ...content, ctas: kept } });
      continue;
    }
    const demo = DEMO_SECTIONS.filter((d) => d.kind === s.kind);
    if (FROM_PROFILE.has(s.kind) || !demo.length) continue;
    const sample = (key: string) =>
      new Set(demo.flatMap((d) => ((v) => (Array.isArray(v) ? v.map(stable) : []))(record(d.content)?.[key])));
    // A section with no list (the activity graph) is the demo's as a whole or not at all.
    let changed = demo.some((d) => stable(d.content) === stable(content));
    const cleared = Object.fromEntries(
      Object.entries(content).map(([key, value]) => {
        if (!Array.isArray(value) || wrote.has(`${s.id}.${key}`)) return [key, value];
        const demoItems = sample(key);
        const kept = value.filter((item) => !demoItems.has(stable(item)));
        changed ||= kept.length !== value.length;
        return [key, kept];
      })
    );
    if (!changed) continue;
    const empty = Object.values(cleared).every((v) => !Array.isArray(v) || !v.length);
    // About still shows the place and the email from the profile, so it stays.
    next = updateSection(
      next,
      s.id,
      empty && s.kind !== 'about'
        ? { content: emptyLists(registry[s.kind]!.defaults), enabled: false }
        : { content: cleared }
    );
  }
  return next;
}

/** True when `clearDemo` would take something off this page. */
export const hasDemo = (config: PortfolioConfig): boolean =>
  stable(clearDemo(config, new Set(), { profile: {} } as Fill)) !== stable(config);

/** Section links (`href`) that are exactly the old email's now go to the new one, as the hero's "Email me". */
function relinkEmail(config: PortfolioConfig, from: string, to: string): PortfolioConfig {
  const swap = (value: unknown): unknown => {
    if (Array.isArray(value)) {
      const out = value.map(swap);
      return out.some((v, i) => v !== value[i]) ? out : value;
    }
    if (!value || typeof value !== 'object') return value;
    const entries = Object.entries(value).map(([k, v]) => [k, k === 'href' && v === from ? to : swap(v)] as const);
    return entries.some(([k, v]) => v !== (value as Record<string, unknown>)[k]) ? Object.fromEntries(entries) : value;
  };
  let next = config;
  for (const s of config.sections) {
    const content = swap(s.content);
    if (content !== s.content) next = updateSection(next, s.id, { content });
  }
  return next;
}

/** Bio Markdown as plain text for the site description: link text kept, marks dropped, cut at a word. */
function plainText(markdown: string, max: number): string {
  const text = markdown
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\*+|==/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length <= max ? text : `${text.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
}

/** The page anchors a config has: each section id, and `<section id>-<item id>` for each item with an id. */
const anchors = (config: PortfolioConfig) =>
  new Set(
    config.sections.flatMap((s) => [
      s.id,
      ...((s.content as { items?: { id?: unknown }[] } | null)?.items ?? []).flatMap((item) =>
        typeof item?.id === 'string' ? [`${s.id}-${item.id}`] : []
      )
    ])
  );

type About = { items: { icon: string; text: string; at?: { label: string; href?: string } }[] };
type Jobs = { items: { id?: string; company: string; positions: { title: string }[] }[] };

/**
 * Without About lines from the CV, a line that named an old job (linked to experience item n) is pointed at the
 * new job n: its link goes there, and its text and label change only where they were the old job's own title and
 * company. Everything else on the line is the person's and stays. With no new job n, the line stays without its
 * link. Nothing is made up: the new words come from the CV's experience.
 */
function aboutFromJobs(before: PortfolioConfig, after: PortfolioConfig): PortfolioConfig {
  const was = before.sections.find((s) => s.kind === 'experience');
  const now = after.sections.find((s) => s.kind === 'experience');
  if (!was || !now) return after;
  const oldJobs = (was.content as Jobs).items ?? [];
  const newJobs = (now.content as Jobs).items ?? [];
  const index = (href?: string) => oldJobs.findIndex((j) => !!j.id && href === `#${was.id}-${j.id}`);
  const same = (a: string | undefined, b: string | undefined) =>
    !!a && !!b && plain(a).trim().toLowerCase() === plain(b).trim().toLowerCase();
  let next = after;
  for (const s of after.sections) {
    const content = s.content as About;
    if (s.kind !== 'about' || !content?.items?.some((i) => index(i.at?.href) >= 0)) continue;
    const items = content.items.map((i) => {
      const n = index(i.at?.href);
      if (n < 0 || !i.at) return i;
      const old = oldJobs[n]!;
      const job = newJobs[n];
      if (!job?.id) return { ...i, at: { label: i.at.label } };
      const title = job.positions[0]?.title;
      return {
        ...i,
        text: title && same(i.text, old.positions[0]?.title) ? title.slice(0, 120) : i.text,
        at: {
          label: same(i.at.label, old.company) ? job.company.slice(0, 80) : i.at.label,
          href: `#${now.id}-${job.id}`
        }
      };
    });
    next = updateSection(next, s.id, { content: { ...content, items } });
  }
  return next;
}

/** An About line that linked to an item the fill replaced keeps its label, without the dead link. */
function unlinkGone(before: PortfolioConfig, after: PortfolioConfig): PortfolioConfig {
  const had = anchors(before);
  const has = anchors(after);
  const gone = (href?: string) => !!href?.startsWith('#') && had.has(href.slice(1)) && !has.has(href.slice(1));
  let next = after;
  for (const s of after.sections) {
    const content = s.content as About;
    if (s.kind !== 'about' || !content?.items?.some((i) => gone(i.at?.href))) continue;
    const items = content.items.map((i) => (i.at && gone(i.at.href) ? { ...i, at: { label: i.at.label } } : i));
    next = updateSection(next, s.id, { content: { ...content, items } });
  }
  return next;
}

// A date at the start of a description: "May 2024: …", "2023 - 2024 – …", "03.2024: …".
const LEADING_DATE =
  /^\s*(?:[a-z]{3,9}\.?\s+)?(?:\d{1,2}[./])?\d{4}(?:\s*[-–]\s*(?:(?:[a-z]{3,9}\.?\s+)?(?:\d{1,2}[./])?\d{4}|present|now))?\s*[:–—-]\s*/i;

/**
 * Projects from a CV reply, made safe where the prompt is not followed: a date at the start of a description
 * goes, and a description that two or more projects share goes, because the CV did not write it for either.
 */
/** A job's highlight that names a client site's address is that project's line: it goes, as the project lists it. */
export function withoutClientSites<T extends Record<string, unknown>>(
  jobs: T[],
  projects: Record<string, unknown>[]
): T[] {
  const sites = projects
    .filter((p) => p.client === true && typeof p.link === 'string')
    .map((p) =>
      String(p.link)
        .toLowerCase()
        .replace(/^https?:\/\/(www\.)?|\/+$/g, '')
    )
    .filter(Boolean);
  if (!sites.length) return jobs;
  const names = (line: string) => sites.some((site) => line.toLowerCase().includes(site));
  return jobs.map((job) => {
    const positions = job.positions as { highlights: string[] }[] | undefined;
    if (!positions) return job;
    return { ...job, positions: positions.map((p) => ({ ...p, highlights: p.highlights.filter((h) => !names(h)) })) };
  });
}

export function tidyProjects<T extends { description?: string }>(projects: T[]): T[] {
  const dated = projects.map((p) =>
    p.description === undefined ? p : { ...p, description: p.description.replace(LEADING_DATE, '') }
  );
  const count = new Map<string, number>();
  for (const p of dated) if (p.description) count.set(p.description, (count.get(p.description) ?? 0) + 1);
  return dated.map((p) => {
    if (p.description && count.get(p.description)! < 2) return p;
    const rest = { ...p };
    delete rest.description;
    return rest;
  });
}

/**
 * Sends the CV text and proposes the profile and sections filled from it. `onFill` gets the checked reply,
 * so the screen can offer each part on its own (`pickCv`).
 */
/**
 * True when the CV `text` has the link `href`, letter for letter and whole: `github.com/ex` is not in
 * `github.com/example`, and `a.io` is not in `data.io`. The scheme, `www.` and a last slash do not count.
 */
export function linkInText(text: string, href: unknown): boolean {
  const bare = String(href ?? '')
    .toLowerCase()
    .replace(/^(https?:\/\/(www\.)?|mailto:|tel:)|\/+$/g, '');
  const cv = text.toLowerCase();
  for (let at = bare ? cv.indexOf(bare) : -1; at >= 0; at = cv.indexOf(bare, at + 1))
    if (!/[\w-]/.test(cv[at - 1] ?? '') && !/[\w-]/.test(cv[at + bare.length] ?? '')) return true;
  return false;
}

export async function proposeCv(input: {
  config: PortfolioConfig;
  text: string;
  ask: Ask;
  signal?: AbortSignal;
  onFill?: (fill: CvFound) => void;
}): Promise<Proposed> {
  const text = input.text.trim();
  if (!text) return { ok: false, message: 'Paste your CV text first' };
  if (text.length > CV_MAX) return { ok: false, message: `The CV is longer than ${CV_MAX} characters` };
  return proposeValue({
    config: input.config,
    schema: CvFill,
    system: `You read a CV and fill in a portfolio page from it.
Use only what the CV says. Leave out every optional field the CV does not state, and return an empty list where it has nothing.
Keep the CV's own words and verbs: never make a role or a result bigger than the CV says ("worked on" never becomes "led").
"bio" is the CV's own summary or profile text, close to word for word; when the CV has no summary, "bio" is an empty list.
Work listed under a job (its products, clients or roles) stays in that job: those lines are the job's highlights, as the CV writes them. A client website the CV lists with its address is a "projects" item instead: "client" true, the client's or the site's name as the title, the address as "link"; the job keeps one highlight that names that work, not a line per site. Such a product may also be a "projects" item, but only with that product's own CV lines as its description; a name in a list with no lines of its own is not a project.
A description has no dates: dates go in their own fields or are left out.
A job's or a project's "skills" are the tools and skills the CV names in that job's or project's own lines.
"about" is up to 8 short lines that sum the person up from the CV, for example "8 years building web apps", each with the icon that fits best. The page lists the jobs, schools, place and email elsewhere: at most one line names the current job, and no line repeats a job title, a school, the place, the email or a link.
Dates in experience are "03.2024" or "2024". A job that is still going has no end and "current": true.
"side" is true for part-time or freelance work beside a main job; "client" is true for a project made for a client; "open" is false.
A project's tools go in its "skills"; its "description" says what it is and does, and does not start with a date or a list of tools.
Take everything the CV has. Volunteer work is an "experience" item with "side": true. Languages the person speaks are "skills" in a group named as the CV names them, for example "Languages". An award or honour is a "certifications" item: its name, who gave it, and the date.
"testimonials" are the quotes of other people printed in the CV, word for word; a reference with no quote is left out.
"openSource" is open source work whose repository link is written in the CV; without that link it is a "projects" item.
"stats" is up to 4 numbers the CV states outright, such as years of experience or projects shipped; never count or work one out. A unit such as "%", "+" or "k" goes in "suffix", never in the label ("" when there is none): "Error rate cut" with number 40 and suffix "%".
"services" is what the person offers to clients, only when the CV lists it. "publications" is each paper, article, book or talk: its title, where it came out ("by") and the date as the CV writes it; "" for what the CV does not say.
A link is copied from the CV letter for letter; a link that is not in the CV text is left out.
${RULES}`,
    user: `The CV:\n${fence('cv', text)}`,
    apply: (config, reply) => {
      // A link the CV text does not have is not the CV's: it goes, and an open source item with it.
      const inCv = (href: unknown) => linkInText(text, href);
      const linked = <T extends Record<string, unknown>>(items: T[], key: string) =>
        items.map((item) =>
          inCv(item[key]) ? item : (Object.fromEntries(Object.entries(item).filter(([k]) => k !== key)) as T)
        );
      const projects = tidyProjects(linked(reply.projects, 'link'));
      const found = {
        ...reply,
        experience: withoutClientSites(linked(reply.experience, 'href'), projects),
        projects,
        openSource: reply.openSource.filter((item) => inCv(item.href)),
        socials: cvLinks(text),
        sample: hasDemo(config)
      };
      input.onFill?.(found);
      return applyCv(config, found);
    },
    ask: input.ask,
    signal: input.signal
  });
}
