import type { PortfolioConfig } from '@portfolioforge/schema';

/** One thing the person could do to make the page better. */
export type Suggestion = {
  /** Unique among all suggestions. */
  id: string;
  /** Plain words: what to do. */
  message: string;
  /** How much it counts, 1 (small) to 5 (large). */
  weight: number;
  /** The config path it is about, for a jump to the field: `profile.bio`. */
  path?: string;
  /** The id of a skill (`lib/ai/skills`) that does it. */
  skill?: string;
};

/**
 * One local check of the config: no network, no AI. It returns a suggestion for each thing it finds, or
 * none. One file in `checks/` is one check; `index.ts` lists them.
 */
export type Check = {
  id: string;
  category: 'content' | 'seo' | 'accessibility' | 'design';
  run(config: PortfolioConfig): Suggestion[];
};
