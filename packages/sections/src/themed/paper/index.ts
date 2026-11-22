import type { ThemedLayouts } from '@portfolioforge/engine';
import type { SectionKind } from '@portfolioforge/schema';
import About from './about';
import Contact from './contact';
import Education from './education';
import Experience from './experience';
import { CoverAfter, CoverCentred, CoverInset, CoverPlate } from './hero';
import Projects from './projects';
import Skills from './skills';
import Socials from './socials';
import Stats from './stats';
import { tier2, tier2Exempt } from './tier2';

/**
 * Paper's own section layouts: kind, then variant id (one of that kind's own variants), then the layout. Each
 * layout lives in ./<kind>.tsx and takes the kind's VariantProps. A kind left out draws its own variant.
 */
export const paper: ThemedLayouts = {
  hero: {
    centered: { label: 'Cover, centred', Component: CoverCentred },
    split: { label: 'Cover, portrait inset', Component: CoverInset },
    editorial: { label: 'Cover, portrait plate', Component: CoverPlate },
    classic: { label: 'Cover', Component: CoverAfter }
  },
  about: { classic: { label: 'Editor’s letter', Component: About } },
  socials: { classic: { label: 'Find me line', Component: Socials } },
  experience: { classic: { label: 'CV table', Component: Experience } },
  projects: { classic: { label: 'Front page', Component: Projects } },
  skills: { classic: { label: 'Book index', Component: Skills } },
  education: { classic: { label: 'Ruled list', Component: Education } },
  contact: { classic: { label: 'Letters', Component: Contact } },
  stats: { classic: { label: 'By the numbers', Component: Stats } },
  ...tier2
};

/** Kinds this theme leaves to the kind's own variant, each with its reason (`themed.test.ts` reads it). */
export const exempt: Partial<Record<SectionKind, string>> = {
  ...tier2Exempt,
  video: 'The kind’s own layouts: the panel and heading already take the theme look.'
};
