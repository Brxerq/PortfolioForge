import type { ThemedLayouts } from '@portfolioforge/engine';
import type { SectionKind } from '@portfolioforge/schema';
import ForgeAbout from './about';
import ForgeContact from './contact';
import ForgeEducation from './education';
import ForgeExperience from './experience';
import ForgeHero, { ForgeEditorialHero, ForgeSplitHero } from './hero';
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
  // One stage, three arrangements of it (data-stage); classic is the centred one.
  hero: {
    centered: { label: 'Centre stage', Component: ForgeHero },
    split: { label: 'Split stage', Component: ForgeSplitHero },
    editorial: { label: 'Marquee name', Component: ForgeEditorialHero },
    classic: { label: 'Stage', Component: ForgeHero }
  },
  about: { classic: { label: 'Lit bio', Component: ForgeAbout } },
  socials: { classic: { label: 'Plinth', Component: ForgeSocials } },
  experience: { classic: { label: 'Forged rail', Component: ForgeExperience } },
  projects: { classic: { label: 'Showcase strip', Component: ForgeProjects } },
  skills: { classic: { label: 'Embers', Component: ForgeSkills } },
  education: { classic: { label: 'Stair', Component: ForgeEducation } },
  contact: { classic: { label: 'Lit door', Component: ForgeContact } },
  stats: { classic: { label: 'Numerals', Component: ForgeStats } }
};

/** Kinds this theme leaves to the kind's own variant, each with its reason (`themed.test.ts` reads it). */
export const exempt: Partial<Record<SectionKind, string>> = { ...tier2Exempt };
