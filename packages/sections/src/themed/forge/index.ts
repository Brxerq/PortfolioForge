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
  // One room, four arrangements of it (data-stage): the name as a sign as wide as the room in each.
  hero: {
    centered: { label: 'Centred sign', Component: ForgeHero },
    split: { label: 'Sign on the floor', Component: ForgeSplitHero },
    editorial: { label: 'Cut sign', Component: ForgeEditorialHero },
    classic: { label: 'Sign', Component: ForgeStageHero }
  },
  about: { classic: { label: 'Statement', Component: ForgeAbout } },
  socials: { classic: { label: 'Links', Component: ForgeSocials } },
  experience: { classic: { label: 'Rows', Component: ForgeExperience } },
  projects: { classic: { label: 'Large work', Component: ForgeProjects } },
  skills: { classic: { label: 'Word lines', Component: ForgeSkills } },
  education: { classic: { label: 'Rows', Component: ForgeEducation } },
  contact: { classic: { label: 'Large email', Component: ForgeContact } },
  stats: { classic: { label: 'Pixel numbers', Component: ForgeStats } }
};

/** Kinds this theme leaves to the kind's own variant, each with its reason (`themed.test.ts` reads it). */
export const exempt: Partial<Record<SectionKind, string>> = { ...tier2Exempt };
