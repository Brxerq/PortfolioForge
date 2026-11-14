import type { ThemedLayouts } from '@portfolioforge/engine';
import type { SectionKind } from '@portfolioforge/schema';

/**
 * Midnight (forge)'s own section layouts: kind, then variant id (one of that kind's own variants), then the layout. Each
 * layout lives in ./<kind>.tsx and takes the kind's VariantProps. A kind left out draws its own variant.
 */
export const forge: ThemedLayouts = {};

/** Kinds this theme leaves to the kind's own variant, each with its reason (`themed.test.ts` reads it). */
export const exempt: Partial<Record<SectionKind, string>> = {};
