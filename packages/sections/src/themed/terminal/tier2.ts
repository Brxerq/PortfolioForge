import type { ThemedLayouts } from '@portfolioforge/engine';
import type { SectionKind } from '@portfolioforge/schema';

/** Terminal's Tier 2 layouts, in the shape of `terminal` in ./index.ts, which merges them. Each kind lives in one file only. */
export const tier2: ThemedLayouts = {};

/** Tier 2 kinds left to the kind's own variant, each with its reason; merged into `exempt` in ./index.ts. */
export const tier2Exempt: Partial<Record<SectionKind, string>> = {};
