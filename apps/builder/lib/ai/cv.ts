import { z } from 'zod';
import { plain, Profile, type PortfolioConfig } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import { cvLinks } from '../cv/links';
import { addSection, updateSection } from '../history';
import { proposeValue, type Proposed } from './propose';
import { CV_MAX, fence, RULES, type Ask } from './types';

// "Fill from my CV": what is asked for, and how the reply goes into the config.

const CV_KINDS = ['about', 'experience', 'education', 'skills', 'projects'] as const;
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
 * to keep the schema within what the providers take (16 optional fields).
 */
export const CvFill = z.strictObject({
  profile: Profile.pick({ name: true, headline: true, bio: true, location: true, email: true }).partial(),
  about: cvItems('about', ['at']).optional(),
  experience: cvItems('experience', ['id', 'logo']),
  education: cvItems('education', ['logo']),
  certifications: (registry.education!.schema as z.ZodObject).shape.certifications as z.ZodType<unknown[]>,
  skills: cvItems('skills', []),
  projects: cvItems('projects', ['id', 'logo', 'cover', 'gallery'])
});
export type CvFill = z.infer<typeof CvFill>;
/** A checked reply with the links found in the CV text itself (`cvLinks`), never by the AI. */
export type CvFound = CvFill & { socials: Profile['socials'] };

/** The parts of a CV fill the person can take or leave, as the screen names them. */
export const CV_PARTS = {
  profile: 'Profile',
  socials: 'Links',
  about: 'About',
  experience: 'Experience',
  education: 'Education',
  certifications: 'Certificates',
  skills: 'Skills',
  projects: 'Projects'
} as const;
export type CvPart = keyof typeof CV_PARTS;

/** The profile fields a fill has, without an empty bio: an empty list means the CV had nothing for it. */
const profileOf = ({ profile }: CvFill): CvFill['profile'] => {
  const { bio, ...rest } = profile;
  return bio?.length ? { ...rest, bio } : rest;
};

/** The parts the reply has something for, in the order of `CV_PARTS`. */
export function cvParts(fill: CvFound): CvPart[] {
  const has: Record<CvPart, boolean> = {
    profile: Object.keys(profileOf(fill)).length > 0,
    socials: fill.socials.length > 0,
    about: !!fill.about?.length,
    experience: fill.experience.length > 0,
    education: fill.education.length > 0,
    certifications: fill.certifications.length > 0,
    skills: fill.skills.length > 0,
    projects: fill.projects.length > 0
  };
  return (Object.keys(CV_PARTS) as CvPart[]).filter((p) => has[p]);
}

/** The fill with only `parts`; the others are left empty, so `applyCv` does not touch them. */
export function pickCv(fill: CvFound, parts: CvPart[]): CvFound {
  const take = new Set(parts);
  const list = <T>(part: CvPart, items: T[] | undefined): T[] => (take.has(part) && items) || [];
  return {
    profile: take.has('profile') ? profileOf(fill) : {},
    socials: list('socials', fill.socials),
    about: list('about', fill.about),
    experience: list('experience', fill.experience),
    education: list('education', fill.education),
    certifications: list('certifications', fill.certifications),
    skills: list('skills', fill.skills),
    projects: list('projects', fill.projects)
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

/**
 * Puts a checked CV reply into the config: the profile fields and links it has, and each list into the first
 * section of its kind (or a new section). An empty list changes nothing. A new headline drops the rotating
 * headlines; a new name and headline give the site title (and the bio its description); an About link to an
 * item that is gone loses its link. The caller runs `check` on the result.
 */
export function applyCv(config: PortfolioConfig, fill: CvFill & { socials?: Profile['socials'] }): PortfolioConfig {
  // Item ids are page anchors too, so they also stay clear of the section ids.
  const ids = new Set(config.sections.map((s) => s.id));
  const withIds = (items: Record<string, unknown>[], name: string) =>
    items.map((item) => ({ id: slug(String(item[name]), ids), ...item }));
  const lists: Record<CvKind, Record<string, unknown[]>> = {
    about: { items: fill.about ?? [] },
    experience: { items: withIds(fill.experience, 'company') },
    education: { items: fill.education, certifications: fill.certifications },
    skills: { items: fill.skills },
    projects: { items: withIds(fill.projects, 'title') }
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
  const kept = config.profile.socials.map((s) => (many.has(s.kind) ? s : (fromCv.get(s.kind) ?? s)));
  const added = [...fromCv.values()].filter((s) => !config.profile.socials.some((h) => h.kind === s.kind));
  const relinked = added.length || kept.some((s, i) => s !== config.profile.socials[i]);
  const socials = relinked ? { socials: [...kept, ...added].slice(0, 20) } : {};
  const found = profileOf(fill);
  const profile: PortfolioConfig['profile'] = { ...config.profile, ...found, ...socials };
  // The rotating headlines were written for the old headline: none come from the CV, so none stay.
  if (found.headline) delete profile.flipHeadlines;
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
    next = existing
      ? updateSection(next, existing.id, { content })
      : addSection(next, { kind, variant: Object.keys(registry[kind]!.variants)[0]!, content }).config;
  }
  if (!fill.about?.length && fill.experience.length) next = aboutFromJobs(config, next);
  next = unlinkGone(config, next);
  const old = config.profile.email;
  return email && old && email !== old ? relinkEmail(next, `mailto:${old}`, `mailto:${email}`) : next;
}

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

/**
 * Sends the CV text and proposes the profile and sections filled from it. `onFill` gets the checked reply,
 * so the screen can offer each part on its own (`pickCv`).
 */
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
"about" is up to 8 short lines that sum the person up from the CV, for example "Developer at Acme Labs", each with the icon that fits best.
Dates in experience are "03.2024" or "2024". A job that is still going has no end and "current": true.
"side" is true for part-time or freelance work beside a main job; "client" is true for a project made for a client; "open" is false.
${RULES}`,
    user: `The CV:\n${fence('cv', text)}`,
    apply: (config, reply) => {
      const found = { ...reply, socials: cvLinks(text) };
      input.onFill?.(found);
      return applyCv(config, found);
    },
    ask: input.ask,
    signal: input.signal
  });
}
