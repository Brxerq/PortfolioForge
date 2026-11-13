import { z } from 'zod';
import { Href, isRealDate } from '@portfolioforge/schema';

/** The graph is drawn from the seed, never fetched. `end` is its last day. */
export const activitySchema = z.strictObject({
  seed: z.number().int().min(0).max(999_999),
  end: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'Use a date like 2026-01-31' })
    .refine(isRealDate, { message: 'This date does not exist' })
    .refine((d) => !Number.isNaN(Date.parse(`${d}T00:00:00Z`)), { message: 'This date does not exist' }),
  source: z.strictObject({ label: z.string().min(1).max(60), href: Href.optional() }).optional()
});

export type ActivityContent = z.infer<typeof activitySchema>;

export const activityDefaults: ActivityContent = { seed: 1, end: '2026-01-31' };
