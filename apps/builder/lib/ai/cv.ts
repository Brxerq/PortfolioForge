import { z } from 'zod';
import { Profile, type PortfolioConfig } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import { addSection, updateSection } from '../history';
import { proposeValue, type Proposed } from './propose';
import { CV_MAX, fence, RULES, type Ask } from './types';

// "Fill from my CV": what is asked for, and how the reply goes into the config.

const CV_KINDS = ['experience', 'education', 'skills', 'projects'] as const;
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

/** What "Fill from my CV" asks for. Every list may be empty; every profile field may be left out. */
export const CvFill = z.strictObject({
  profile: Profile.pick({ name: true, headline: true, bio: true, location: true, email: true }).partial(),
  experience: cvItems('experience', ['id', 'logo']),
  education: cvItems('education', ['logo']),
  certifications: (registry.education!.schema as z.ZodObject).shape.certifications as z.ZodType<unknown[]>,
  skills: cvItems('skills', []),
  projects: cvItems('projects', ['id', 'logo', 'cover', 'gallery'])
});
export type CvFill = z.infer<typeof CvFill>;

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
 * Puts a checked CV reply into the config: the profile fields it has, and each list into the first section
 * of its kind (or a new section). An empty list changes nothing. The caller runs `check` on the result.
 */
export function applyCv(config: PortfolioConfig, fill: CvFill): PortfolioConfig {
  // Item ids are page anchors too, so they also stay clear of the section ids.
  const ids = new Set(config.sections.map((s) => s.id));
  const withIds = (items: Record<string, unknown>[], name: string) =>
    items.map((item) => ({ id: slug(String(item[name]), ids), ...item }));
  const lists: Record<CvKind, Record<string, unknown[]>> = {
    experience: { items: withIds(fill.experience, 'company') },
    education: { items: fill.education, certifications: fill.certifications },
    skills: { items: fill.skills },
    projects: { items: withIds(fill.projects, 'title') }
  };
  let next: PortfolioConfig = { ...config, profile: { ...config.profile, ...fill.profile } };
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
  return next;
}

/** Sends the CV text and proposes the profile and sections filled from it. */
export async function proposeCv(input: {
  config: PortfolioConfig;
  text: string;
  ask: Ask;
  signal?: AbortSignal;
}): Promise<Proposed> {
  const text = input.text.trim();
  if (!text) return { ok: false, message: 'Paste your CV text first' };
  if (text.length > CV_MAX) return { ok: false, message: `The CV is longer than ${CV_MAX} characters` };
  return proposeValue({
    config: input.config,
    schema: CvFill,
    system: `You read a CV and fill in a portfolio page from it.
Use only what the CV says. Leave out every optional field the CV does not state, and return an empty list where it has nothing.
Dates in experience are "03.2024" or "2024". A job that is still going has no end and "current": true.
"side" is true for part-time or freelance work beside a main job; "client" is true for a project made for a client; "open" is false.
${RULES}`,
    user: `The CV:\n${fence('cv', text)}`,
    apply: applyCv,
    ask: input.ask,
    signal: input.signal
  });
}
