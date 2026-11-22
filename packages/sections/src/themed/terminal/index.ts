import type { ThemedLayouts } from '@portfolioforge/engine';
import type { SectionKind } from '@portfolioforge/schema';
import About from './about';
import Contact from './contact';
import Education from './education';
import Experience from './experience';
import { heroAs } from './hero';
import Projects from './projects';
import Skills from './skills';
import Socials from './socials';
import Stats from './stats';
import { tier2, tier2Exempt } from './tier2';

/**
 * Terminal's own section layouts: kind, then variant id (one of that kind's own variants), then the layout. Each
 * layout lives in ./<kind>.tsx and takes the kind's VariantProps. A kind left out draws its own variant.
 */
export const terminal: ThemedLayouts = {
  hero: {
    centered: { label: 'finger (centred)', Component: heroAs('centered') },
    split: { label: 'neofetch (picture last)', Component: heroAs('split') },
    editorial: { label: 'cat README.md', Component: heroAs('editorial') },
    classic: { label: 'whoami', Component: heroAs('classic') }
  },
  about: { classic: { label: 'cat about.md', Component: About } },
  socials: { classic: { label: 'ls ~/links', Component: Socials } },
  experience: { classic: { label: 'cat experience.log', Component: Experience } },
  projects: { classic: { label: 'ls ~/projects', Component: Projects } },
  skills: { classic: { label: 'cat stack.txt', Component: Skills } },
  education: { classic: { label: 'cat education.md', Component: Education } },
  contact: { classic: { label: 'mail', Component: Contact } },
  stats: { classic: { label: 'top', Component: Stats } },
  ...tier2
};

/** Kinds this theme leaves to the kind's own variant, each with its reason (`themed.test.ts` reads it). */
export const exempt: Partial<Record<SectionKind, string>> = {
  ...tier2Exempt,
  video: 'The kind’s own layouts: the panel and heading already take the theme look.'
};
