import type { ThemedLayouts } from '@portfolioforge/engine';
import type { SectionKind } from '@portfolioforge/schema';
import ForgeAbout from './about';
import ForgeContact from './contact';
import ForgeEducation from './education';
import ForgeExperience from './experience';
import ForgeHero, { ForgeEditorialHero, ForgeSplitHero, ForgeStageHero } from './hero';
import ForgeProjects from './projects';
import ForgeSkills from './skills';
import ForgeSocials from './socials';
import ForgeStats from './stats';
import { tier2, tier2Exempt } from './tier2';

/**
 * Midnight (forge)'s own section layouts: kind, then variant id (one of that kind's own variants), then the layout. Each
 * layout lives in ./<kind>.tsx and takes the kind's VariantProps. A kind left out draws its own variant.
 */
export const forge: ThemedLayouts = {
  ...tier2,
  // Four arrangements of the nameplate (data-stage).
  hero: {
    centered: { label: 'Centred', Component: ForgeHero },
    split: { label: 'Picture at the end', Component: ForgeSplitHero },
    editorial: { label: 'Lit sign', Component: ForgeEditorialHero },
    classic: { label: 'Nameplate', Component: ForgeStageHero }
  },
  about: { classic: { label: 'Two-tone bio', Component: ForgeAbout } },
  socials: { classic: { label: 'Chips', Component: ForgeSocials } },
  experience: { classic: { label: 'Rail', Component: ForgeExperience } },
  projects: { classic: { label: 'Bracket cards', Component: ForgeProjects } },
  skills: { classic: { label: 'Chips', Component: ForgeSkills } },
  education: { classic: { label: 'Rows', Component: ForgeEducation } },
  contact: { classic: { label: 'Large email', Component: ForgeContact } },
  stats: { classic: { label: 'Wired tiles', Component: ForgeStats } }
};

/** Kinds this theme leaves to the kind's own variant, each with its reason (`themed.test.ts` reads it). */
export const exempt: Partial<Record<SectionKind, string>> = {
  ...tier2Exempt,
  video: 'The kind’s own layouts: the panel and heading already take the theme look.'
};
