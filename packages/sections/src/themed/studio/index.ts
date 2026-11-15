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
    centered: { label: 'Centred poster', Component: Centered },
    split: { label: 'Split poster', Component: Split },
    editorial: { label: 'Masthead', Component: Editorial },
    classic: { label: 'Bento', Component: Bento }
  },
  about: { classic: { label: 'Bio and fact tiles', Component: About } },
  socials: { classic: { label: 'Icon tiles', Component: Socials } },
  experience: { classic: { label: 'Card deck', Component: Experience } },
  projects: { classic: { label: 'Bento tiles', Component: Projects } },
  skills: { classic: { label: 'Sticker sheet', Component: Skills } },
  education: { classic: { label: 'School tiles', Component: Education } },
  contact: { classic: { label: 'Closing tile', Component: Contact } },
  stats: { classic: { label: 'Number tiles', Component: Stats } },
  ...tier2
};

/** Kinds this theme leaves to the kind's own variant, each with its reason (`themed.test.ts` reads it). */
export const exempt: Partial<Record<SectionKind, string>> = { ...tier2Exempt };
