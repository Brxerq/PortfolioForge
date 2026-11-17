import { fill, messagesNow } from '../../i18n';
import { demoCompanies, demoConfig, demoProfile } from '@portfolioforge/demo-data';
import { plain } from '@portfolioforge/schema';
import type { Check, Suggestion } from '../types';
import { record, visibleSections } from '../walk';
import { sectionLabel } from '../../problems';

const demoFlips = new Set<string>(demoProfile.flipHeadlines);
const demoLinks = new Set<string>(demoProfile.socials.map((s) => s.href));
const demoQuotes = new Set(
  demoConfig.sections
    .filter((s) => s.kind === 'testimonials')
    .flatMap((s) => (s.content as { items: { quote: string }[] }).items.map((i) => plain(i.quote)))
);
const has = (text: string, name: string) => text.toLowerCase().includes(name.trim().toLowerCase());

// Text only the demo has: its company names as whole words, and its sentences as they are. Not the demo
// person's first name, which a real person can have, and not "Northwind", a name real companies use.
const demoNames = demoCompanies.filter((c) => c !== 'Northwind');
const nameRes = demoNames.map((n) => [n, new RegExp(`(?<![\\p{L}\\p{N}])${n}(?![\\p{L}\\p{N}])`, 'u')] as const);
const strings = (v: unknown): string[] =>
  typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(strings) : Object.values(record(v) ?? {}).flatMap(strings);
/** A demo sentence: words that end with a full stop, or a long line. A short title like "Founder" is not one. */
const demoSentences = new Set(
  strings([demoProfile.bio, demoConfig.sections.map((s) => s.content)])
    .map((t) => plain(t))
    .filter((t) => t.includes(' ') && (/[.!?]$/.test(t.trim()) || t.length >= 40))
);

/** The first text under `value` that is a demo sentence or names a demo company, with its path and the names. */
function sampleIn(value: unknown, path: string): { path: string; names: string[] } | null {
  if (typeof value === 'string') {
    // Marks (**bold**, ==accent==) put on a sample text do not make it the person's own.
    value = plain(value);
    const names = nameRes.filter(([, re]) => re.test(value as string)).map(([n]) => n);
    return names.length || demoSentences.has(value as string) ? { path, names } : null;
  }
  const entries = Array.isArray(value)
    ? value.map((v, i) => [`${path}[${i}]`, v] as const)
    : Object.entries(record(value) ?? {}).map(([k, v]) => [`${path}.${k}`, v] as const);
  for (const [at, v] of entries) {
    const hit = sampleIn(v, at);
    if (hit) return hit;
  }
  return null;
}
/** The suggestion names its place first ("Experience: …"), so the rows can be told apart. */
const sample = (hit: { names: string[] }, where: string) =>
  hit.names.length
    ? fill(messagesNow().score.sampleNames, { where, names: hit.names.join(', ') })
    : fill(messagesNow().score.sample, { where });

/** Text from the demo person that is still on the page of someone else, as after "Fill from my CV". Listed, not deleted. */
export const demoContent: Check = {
  id: 'demo-content',
  category: 'content',
  run: (config) => {
    const { profile, site } = config;
    const out: Suggestion[] = [];
    const demoPerson = !profile.name.trim() || profile.name.trim() === demoProfile.name;
    // Sample text is listed whoever the person is: the name says nothing about the rest of the page.
    const bio = sampleIn(profile.bio, 'profile.bio');
    if (bio)
      out.push({ id: 'demo-bio', message: sample(bio, messagesNow().bar.steps.profile), weight: 3, path: bio.path });
    for (const { s, i } of visibleSections(config)) {
      // Sample testimonials are listed below on their own.
      const quotes = record(s.content)?.items;
      if (
        !demoPerson &&
        s.kind === 'testimonials' &&
        Array.isArray(quotes) &&
        quotes.some((t) => demoQuotes.has(plain(String(record(t)?.quote))))
      )
        continue;
      const hit = sampleIn(s.content, `sections[${i}].content`);
      if (hit) out.push({ id: `demo-names:${s.id}`, message: sample(hit, sectionLabel(s)), weight: 3, path: hit.path });
    }
    if (demoPerson) return out;
    if (!has(site.title, profile.name))
      out.push({ id: 'demo-site-title', message: messagesNow().score.siteTitle, weight: 2, path: 'site.title' });
    // A description without the name is often the person's own (the CV fill writes it from the bio): only the
    // demo person's name marks it as left over.
    if (has(site.description, demoProfile.name) && !has(site.description, profile.name))
      out.push({
        id: 'demo-site-description',
        message: messagesNow().score.siteDescription,
        weight: 2,
        path: 'site.description'
      });
    if (profile.flipHeadlines?.some((h) => demoFlips.has(h) && h !== profile.headline))
      out.push({
        id: 'demo-flip-headlines',
        message: messagesNow().score.flips,
        weight: 2,
        path: 'profile.flipHeadlines'
      });
    if (profile.socials.some((s) => demoLinks.has(s.href)))
      out.push({
        id: 'demo-socials',
        message: messagesNow().score.socials,
        weight: 3,
        path: 'profile.socials'
      });
    for (const { s, i } of visibleSections(config)) {
      const content = record(s.content);
      const items = content?.items;
      if (
        s.kind === 'testimonials' &&
        Array.isArray(items) &&
        items.some((t) => demoQuotes.has(plain(String(record(t)?.quote))))
      )
        out.push({
          id: `demo-testimonials:${s.id}`,
          message: messagesNow().score.testimonials,
          weight: 3,
          path: `sections[${i}].content.items`
        });
      // The hero's buttons, such as "Email me", can still go to the sample address.
      const ctas = content?.ctas;
      if (s.kind === 'hero' && Array.isArray(ctas) && ctas.some((c) => demoLinks.has(record(c)?.href as string)))
        out.push({
          id: `demo-hero-links:${s.id}`,
          message: messagesNow().score.heroLinks,
          weight: 3,
          path: `sections[${i}].content.ctas`
        });
    }
    return out;
  }
};
