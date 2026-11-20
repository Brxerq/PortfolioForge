import { z } from 'zod';
import { Href, isRealDate } from '@portfolioforge/schema';

/** A GitHub user name: letters, digits and single dashes inside, at most 39 characters. */
export const GITHUB_USER = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

/**
 * The graph is drawn from `github` when it is there: a person's real public contributions, copied from github.com
 * by the builder's "Get from GitHub" button and kept here, so the site itself fetches nothing. Without it the graph
 * is made up from the seed. `end` is the last day either way.
 */
export const activitySchema = z.strictObject({
  seed: z.number().int().min(0).max(999_999),
  end: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'Use a date like 2026-01-31' })
    .refine(isRealDate, { message: 'This date does not exist' })
    .refine((d) => !Number.isNaN(Date.parse(`${d}T00:00:00Z`)), { message: 'This date does not exist' }),
  source: z.strictObject({ label: z.string().min(1).max(60), href: Href.optional() }).optional(),
  github: z
    .strictObject({
      user: z.string().regex(GITHUB_USER, { message: 'Use a GitHub user name, like example' }),
      // One entry a day, the last one on `end`: the count, and GitHub's own shade (0 to 4) as one digit.
      counts: z.array(z.number().int().min(0).max(99_999)).min(1).max(371),
      levels: z.string().regex(/^[0-4]{1,371}$/)
    })
    .refine((g) => g.counts.length === g.levels.length, { message: 'Each day needs a count and a shade' })
    .optional()
});

export type ActivityContent = z.infer<typeof activitySchema>;

export const activityDefaults: ActivityContent = { seed: 1, end: '2026-01-31' };
