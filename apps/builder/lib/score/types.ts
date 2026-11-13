import type { PortfolioConfig } from '@portfolioforge/schema';

/** The four parts of the score. */
export const CATEGORIES = ['content', 'seo', 'accessibility', 'design'] as const;
export type Category = (typeof CATEGORIES)[number];

/**
 * The skills (`lib/ai/skills`) a suggestion may name. Some are written in a later wave: a suggestion keeps the id
 * so its Fix button can find the skill once it exists.
 */
export const FIX_SKILLS = [
  'rewrite-bio',
  'tighten-projects',
  'fix-seo',
  'fix-accessibility',
  'improve-contrast',
  'fill-alt-text'
] as const;
export type FixSkill = (typeof FIX_SKILLS)[number];

/** One thing the person could do to make the page better. */
export type Suggestion = {
  /** Unique among all suggestions. */
  id: string;
  /** Plain words: what to do. */
  message: string;
  /** How much it counts, 1 (small) to 5 (large). */
  weight: number;
  /** The config path it is about, for a jump to the field: `profile.bio`, `sections[2].content.items[0].link`. */
  path?: string;
  /** The id of a skill that does it. */
  skill?: FixSkill;
};

/**
 * One local check of the config: no network, no AI. It returns a suggestion for each thing it finds, or
 * none. One file in `checks/` is one check; `index.ts` lists them.
 */
export type Check = {
  id: string;
  category: Category;
  run(config: PortfolioConfig): Suggestion[];
};
