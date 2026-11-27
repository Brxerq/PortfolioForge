import { demoProfile } from '@portfolioforge/demo-data';
import type { PortfolioConfig } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import { fill, messagesNow } from '../i18n';
import { sectionLabel } from '../problems';
import { filled, FROM_ELSEWHERE } from './checks/empty-sections';
import { suggestions } from './index';
import type { Suggestion } from './types';
import { blank, record } from './walk';

/** One thing the page still lacks: what to add, and the config path of its field for a jump there. */
export type Missing = Pick<Suggestion, 'id' | 'message' | 'path'>;

/**
 * The Score suggestions that say something is not there yet or is still sample text. The others (a short bio, alt
 * text, contrast) are about what is there, and stay under Suggestions. So does one with a Fix (an empty site
 * description): the missing list has no Fix button.
 */
const FROM_SCORE = /^(bio-empty$|contact-none$|empty-section:|project-link:|demo-|site-url$)/;

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** The path of the first text under `value` (`sections[3].content.items[0].label`), so a jump opens a field. */
function firstText(value: unknown, path: string): string | undefined {
  if (typeof value === 'string') return path;
  const entries = Array.isArray(value)
    ? value.map((v, i) => [`${path}[${i}]`, v] as const)
    : Object.entries(record(value) ?? {}).map(([k, v]) => [`${path}.${k}`, v] as const);
  for (const [at, v] of entries) {
    const hit = firstText(v, at);
    if (hit) return hit;
  }
  return undefined;
}

/**
 * What the page still lacks, from the config alone: nothing is stored, so the list is the same after a reload, and
 * an item goes as soon as its field is filled or changed. A field is missing when it is empty, is still the demo's
 * or a section's sample content, or is one a good page needs (a picture, an email, a link, the web address). A
 * section "Fill from my CV" emptied and hid, because the CV had nothing for it, is listed until it is filled or removed.
 */
export function missing(config: PortfolioConfig): Missing[] {
  const t = messagesNow().score;
  const { profile } = config;
  const out: Missing[] = [];
  const add = (lacks: boolean, id: string, message: string, path: string) => lacks && out.push({ id, message, path });
  add(!profile.avatar || same(profile.avatar, demoProfile.avatar), 'missing-photo', t.missPhoto, 'profile.avatar');
  add(blank(profile.headline), 'missing-headline', t.missHeadline, 'profile.headline');
  add(blank(profile.location), 'missing-location', t.missLocation, 'profile.location');
  // With no link either, the `contact` check below says it.
  add(!profile.email && profile.socials.length > 0, 'missing-email', t.missEmail, 'profile.email');
  add(
    (!!profile.email || profile.socials.length > 0) &&
      profile.socials.every((s) => s.kind === 'email' || s.kind === 'phone'),
    'missing-links',
    t.missLinks,
    'profile.socials'
  );
  out.push(...suggestions(config).filter((s) => FROM_SCORE.test(s.id) && !s.skill));
  config.sections.forEach((s, i) => {
    const path = `sections[${i}].content`;
    if (FROM_ELSEWHERE.has(s.kind)) return;
    const defaults = registry[s.kind]?.defaults;
    // Hidden with exactly what the CV fill leaves (`emptyLists` in `ai/cv.ts`): the kind's start with its lists
    // empty. A section the person hid with other content, sample items included, is theirs to keep hidden.
    // shortcut: a person who empties and hides a section by hand looks the same; a stored mark would tell them apart.
    const start = Object.entries((defaults ?? {}) as Record<string, unknown>);
    const content = s.content as Record<string, unknown>;
    const emptied =
      start.length === Object.keys(content).length &&
      start.every(([k, v]) => same(content[k], Array.isArray(v) ? [] : v));
    if (!s.enabled && emptied)
      out.push({ id: `missing-section:${s.id}`, message: fill(t.missSection, { name: sectionLabel(s) }), path });
    // The sample items a new section starts with ("Add a section"), which the demo text check does not know.
    if (s.enabled && filled(defaults) && same(s.content, defaults) && !out.some((o) => o.path?.startsWith(path)))
      out.push({
        id: `missing-sample:${s.id}`,
        message: fill(t.sample, { where: sectionLabel(s) }),
        path: firstText(s.content, path) ?? path
      });
  });
  return out;
}
