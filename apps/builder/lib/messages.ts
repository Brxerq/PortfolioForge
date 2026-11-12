import type { PortfolioConfig } from '@portfolioforge/schema';

/** Builder to preview: the config to show (always valid) and the selected section. */
export type ToPreview = { type: 'config'; config: PortfolioConfig; selected: string | null };
/** Preview to builder. */
export type FromPreview = { type: 'ready' } | { type: 'select'; id: string };
