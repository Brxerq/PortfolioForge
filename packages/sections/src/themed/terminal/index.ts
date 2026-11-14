import type { ThemedLayouts } from '@portfolioforge/engine';

/**
 * Terminal's own section layouts: kind, then variant id (one of that kind's own variants), then the layout. Each
 * layout lives in ./<kind>.tsx and takes the kind's VariantProps. A kind left out draws its own variant.
 */
export const terminal: ThemedLayouts = {};
