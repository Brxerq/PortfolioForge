import type { ThemedLayouts } from '@portfolioforge/engine';
import type { SectionKind } from '@portfolioforge/schema';
import ForgeHero from './hero';
import { tier2, tier2Exempt } from './tier2';

/**
 * Midnight (forge)'s own section layouts: kind, then variant id (one of that kind's own variants), then the layout. Each
 * layout lives in ./<kind>.tsx and takes the kind's VariantProps. A kind left out draws its own variant.
 */
export const forge: ThemedLayouts = {
  ...tier2,
  // One stage for every hero variant: the theme draws its own structure.
  hero: {
    centered: { label: 'Stage', Component: ForgeHero },
    split: { label: 'Stage', Component: ForgeHero },
    editorial: { label: 'Stage', Component: ForgeHero },
    classic: { label: 'Stage', Component: ForgeHero }
  }
};

/** Kinds this theme leaves to the kind's own variant, each with its reason (`themed.test.ts` reads it). */
export const exempt: Partial<Record<SectionKind, string>> = { ...tier2Exempt };
