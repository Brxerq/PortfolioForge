import type { PortfolioConfig } from '@portfolioforge/schema';
import { bio } from './checks/bio';
import type { Check, Suggestion } from './types';

export type { Check, Suggestion } from './types';

/** Every check. One file in `checks/` is one check: add its line here. */
export const checks: Check[] = [bio];

/** What every check finds, each with its check's id and category. */
export const suggestions = (config: PortfolioConfig): (Suggestion & { check: string; category: Check['category'] })[] =>
  checks.flatMap((c) => c.run(config).map((s) => ({ ...s, check: c.id, category: c.category })));
