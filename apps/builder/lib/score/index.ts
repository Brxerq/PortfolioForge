import type { PortfolioConfig } from '@portfolioforge/schema';
import { fill, messagesNow } from '../i18n';
import { altText } from './checks/alt-text';
import { bio } from './checks/bio';
import { contact } from './checks/contact';
import { contrast } from './checks/contrast';
import { demoContent } from './checks/demo-content';
import { emptySections } from './checks/empty-sections';
import { problems } from './checks/problems';
import { projects } from './checks/projects';
import { seo } from './checks/seo';
import { siteUrl } from './checks/site-url';
import { CATEGORIES, type Category, type Check, type Suggestion } from './types';

export { CATEGORIES, FIX_SKILLS } from './types';
export type { Category, Check, FixSkill, Suggestion } from './types';

/** Every check. One file in `checks/` is one check: add its line here. */
export const checks: Check[] = [
  problems,
  bio,
  contact,
  emptySections,
  projects,
  demoContent,
  seo,
  siteUrl,
  altText,
  contrast
];

export type Found = Suggestion & { check: string; category: Category };

/** What every check finds, each with its check's id and category, heaviest first (ties keep check order). */
export const suggestions = (config: PortfolioConfig): Found[] =>
  checks
    .flatMap((c) => {
      const found = (s: Suggestion): Found => ({ ...s, check: c.id, category: c.category });
      // The builder's config can be mid-edit and break a check's assumptions; one broken check must not blank the screen.
      try {
        return c.run(config).map(found);
      } catch (e) {
        if (process.env.NODE_ENV !== 'production') console.warn(`Score check "${c.id}" failed`, e);
        return [
          found({ id: `check-failed:${c.id}`, message: fill(messagesNow().score.failed, { id: c.id }), weight: 1 })
        ];
      }
    })
    .sort((a, b) => b.weight - a.weight);

export type Score = {
  /** 0 to 100. */
  total: number;
  categories: Record<Category, number>;
  suggestions: Found[];
  /** False while only the local checks count. */
  ai: boolean;
  /** With an AI review: the two totals the final one is made of. */
  parts?: { local: number; ai: number };
};

/**
 * The formula. Each category starts at 100 and falls with the weight of its suggestions: 100 * K / (K + weights).
 * The total is the mean of the four, before rounding. Only fixed numbers and the weights go in, so the same
 * config gives the same score, and a suggestion fewer can never lower it.
 */
const K = 10;
const part = (weights: number) => (100 * K) / (K + weights);

export function localScore(config: PortfolioConfig): Score {
  const list = suggestions(config);
  const raw = Object.fromEntries(
    CATEGORIES.map((c) => [c, part(list.filter((s) => s.category === c).reduce((n, s) => n + s.weight, 0))])
  ) as Record<Category, number>;
  return {
    total: Math.round(CATEGORIES.reduce((n, c) => n + raw[c], 0) / CATEGORIES.length),
    categories: Object.fromEntries(CATEGORIES.map((c) => [c, Math.round(raw[c])])) as Record<Category, number>,
    suggestions: list,
    ai: false
  };
}

/** What an AI review adds: its own category scores and suggestions, for the config it read (`review.ts`). */
export type AiReview = {
  categories: Record<Category, number>;
  suggestions: (Suggestion & { category: Category })[];
  configHash: string;
};

const mean = (values: number[]) => values.reduce((n, v) => n + v, 0) / values.length;

/**
 * The score the screen shows. Without a review, the local one. With one, each category is the mean of the local
 * and the AI number, the total the mean of those, and the AI's suggestions follow the local ones, heaviest first.
 */
export function combine(local: Score, ai?: AiReview): Score {
  if (!ai) return local;
  // The local parts before rounding, from the same weights `localScore` used, so nothing is rounded twice.
  const weights = (c: Category) => local.suggestions.filter((s) => s.category === c).reduce((n, s) => n + s.weight, 0);
  const raw = Object.fromEntries(CATEGORIES.map((c) => [c, (part(weights(c)) + ai.categories[c]) / 2])) as Record<
    Category,
    number
  >;
  const extra: Found[] = ai.suggestions.map((s) => ({ ...s, check: 'ai' })).sort((a, b) => b.weight - a.weight);
  return {
    total: Math.round(mean(CATEGORIES.map((c) => raw[c]))),
    categories: Object.fromEntries(CATEGORIES.map((c) => [c, Math.round(raw[c])])) as Record<Category, number>,
    suggestions: [...local.suggestions, ...extra],
    ai: true,
    parts: { local: local.total, ai: Math.round(mean(CATEGORIES.map((c) => ai.categories[c]))) }
  };
}
