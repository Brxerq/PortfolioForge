import { demoCompanies, demoConfig, demoProfile } from '@portfolioforge/demo-data';
import type { Check, Suggestion } from '../types';
import { record, visibleSections } from '../walk';

const demoFlips = new Set<string>(demoProfile.flipHeadlines);
const demoLinks = new Set<string>(demoProfile.socials.map((s) => s.href));
const demoQuotes = new Set(
  demoConfig.sections
    .filter((s) => s.kind === 'testimonials')
    .flatMap((s) => (s.content as { items: { quote: string }[] }).items.map((i) => i.quote))
);
const has = (text: string, name: string) => text.toLowerCase().includes(name.trim().toLowerCase());

/** The first text under `value` that names one of `names`, with its path and the names it has. */
function namedIn(value: unknown, path: string, names: string[]): { path: string; names: string[] } | null {
  if (typeof value === 'string') {
    const found = names.filter((n) => value.includes(n));
    return found.length ? { path, names: found } : null;
  }
  if (Array.isArray(value)) {
    for (const [i, v] of value.entries()) {
      const hit = namedIn(v, `${path}[${i}]`, names);
      if (hit) return hit;
    }
    return null;
  }
  for (const [k, v] of Object.entries(record(value) ?? {})) {
    const hit = namedIn(v, `${path}.${k}`, names);
    if (hit) return hit;
  }
  return null;
}

/** Text from the demo person that is still on the page of someone else, as after "Fill from my CV". Listed, not deleted. */
export const demoContent: Check = {
  id: 'demo-content',
  category: 'content',
  run: (config) => {
    const { profile, site } = config;
    if (!profile.name.trim() || profile.name.trim() === demoProfile.name) return [];
    const out: Suggestion[] = [];
    // The sample person's name, and the sample companies, anywhere on the page.
    const names = [...demoCompanies, ...(has(profile.name, demoProfile.name) ? [] : [demoProfile.name])];
    const sample = (hit: { names: string[] }) => `Replace the sample text: it names ${hit.names.join(', ')}.`;
    const bio = namedIn(profile.bio, 'profile.bio', names);
    if (bio) out.push({ id: 'demo-bio', message: sample(bio), weight: 3, path: bio.path });
    if (!has(site.title, profile.name))
      out.push({ id: 'demo-site-title', message: 'Put your name in the site title.', weight: 2, path: 'site.title' });
    // A description without the name is often the person's own (the CV fill writes it from the bio): only the
    // demo person's name marks it as left over.
    if (has(site.description, demoProfile.name) && !has(site.description, profile.name))
      out.push({
        id: 'demo-site-description',
        message: 'Write your own site description: it names the sample person.',
        weight: 2,
        path: 'site.description'
      });
    if (profile.flipHeadlines?.some((h) => demoFlips.has(h) && h !== profile.headline))
      out.push({
        id: 'demo-flip-headlines',
        message: 'Replace or remove the sample rotating headlines.',
        weight: 2,
        path: 'profile.flipHeadlines'
      });
    if (profile.socials.some((s) => demoLinks.has(s.href)))
      out.push({
        id: 'demo-socials',
        message: 'Replace or remove the sample links.',
        weight: 3,
        path: 'profile.socials'
      });
    for (const { s, i } of visibleSections(config)) {
      const content = record(s.content);
      const items = content?.items;
      if (
        s.kind === 'testimonials' &&
        Array.isArray(items) &&
        items.some((t) => demoQuotes.has(record(t)?.quote as string))
      )
        out.push({
          id: `demo-testimonials:${s.id}`,
          message: 'Replace or remove the sample testimonials.',
          weight: 3,
          path: `sections[${i}].content.items`
        });
      // Testimonials are listed above when their quotes are the sample ones.
      const named = out.some((o) => o.id === `demo-testimonials:${s.id}`)
        ? null
        : namedIn(s.content, `sections[${i}].content`, names);
      if (named) out.push({ id: `demo-names:${s.id}`, message: sample(named), weight: 3, path: named.path });
      // The hero's buttons, such as "Email me", can still go to the sample address.
      const ctas = content?.ctas;
      if (s.kind === 'hero' && Array.isArray(ctas) && ctas.some((c) => demoLinks.has(record(c)?.href as string)))
        out.push({
          id: `demo-hero-links:${s.id}`,
          message: 'Change the hero buttons that go to the sample links.',
          weight: 3,
          path: `sections[${i}].content.ctas`
        });
    }
    return out;
  }
};
