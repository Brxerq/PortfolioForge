import type { PortfolioConfig } from '@portfolioforge/schema';

/**
 * Builder to preview: the config to show (always valid), the selected section, and the last edit (its store key and
 * time), so the preview can outline the parts that edit changed. A resend of the same edit keeps the same time.
 */
export type ToPreview = {
  type: 'config';
  config: PortfolioConfig;
  selected: string | null;
  changed: { key: string; at: number } | null;
};
/** Preview to builder. */
export type FromPreview = { type: 'ready' } | { type: 'select'; id: string };
