import type { ThemedLayouts } from '@portfolioforge/engine';
import type { SectionKind } from '@portfolioforge/schema';
import About from './about';
import Contact from './contact';
import Education from './education';
import Experience from './experience';
import { Bento, Centered, Editorial, Split } from './hero';
import Projects from './projects';
import Skills from './skills';
import Socials from './socials';
import Stats from './stats';
import { tier2, tier2Exempt } from './tier2';

/**
 * Studio's own section layouts: kind, then variant id (one of that kind's own variants), then the layout. Each
 * layout lives in ./<kind>.tsx and takes the kind's VariantProps. A kind left out draws its own variant.
 */
export const studio: ThemedLayouts = {
  hero: {
    centered: { label: 'Centred name', Component: Centered },
    split: { label: 'Split with picture', Component: Split },
    editorial: { label: 'Masthead', Component: Editorial },
    classic: { label: 'Monument', Component: Bento }
  },
  about: { classic: { label: 'Statement and facts', Component: About } },
  socials: { classic: { label: 'Large links', Component: Socials } },
  experience: { classic: { label: 'Rows', Component: Experience } },
  projects: { classic: { label: 'Large pictures', Component: Projects } },
  skills: { classic: { label: 'Running names and lists', Component: Skills } },
  education: { classic: { label: 'Rows by years', Component: Education } },
  contact: { classic: { label: 'Email on the ink', Component: Contact } },
  stats: { classic: { label: 'Large figures', Component: Stats } },
  ...tier2
};

/** Kinds this theme leaves to the kind's own variant, each with its reason (`themed.test.ts` reads it). */
export const exempt: Partial<Record<SectionKind, string>> = { ...tier2Exempt };
