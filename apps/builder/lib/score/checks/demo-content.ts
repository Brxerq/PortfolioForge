import { demoConfig, demoProfile } from '@portfolioforge/demo-data';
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

/** Text from the demo person that is still on the page of someone else, as after "Fill from my CV". Listed, not deleted. */
export const demoContent: Check = {
  id: 'demo-content',
  category: 'content',
  run: (config) => {
    const { profile, site } = config;
    if (!profile.name.trim() || profile.name.trim() === demoProfile.name) return [];
    const out: Suggestion[] = [];
    if (!has(site.title, profile.name))
      out.push({ id: 'demo-site-title', message: 'Put your name in the site title.', weight: 2, path: 'site.title' });
    if (!has(site.description, profile.name))
      out.push({
        id: 'demo-site-description',
        message: 'Put your name in the site description.',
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
      const items = record(s.content)?.items;
      if (s.kind !== 'testimonials' || !Array.isArray(items)) continue;
      if (items.some((item) => demoQuotes.has(record(item)?.quote as string)))
        out.push({
          id: `demo-testimonials:${s.id}`,
          message: 'Replace or remove the sample testimonials.',
          weight: 3,
          path: `sections[${i}].content.items`
        });
    }
    return out;
  }
};
