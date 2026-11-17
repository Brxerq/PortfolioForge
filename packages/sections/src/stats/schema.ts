import { z } from 'zod';
import { MARKS } from '@portfolioforge/schema';

export const statsSchema = z.strictObject({
  items: z
    .array(
      z.strictObject({
        label: z.string().min(1).max(60).describe(MARKS),
        number: z.number().min(0).max(1_000_000_000),
        /** Shown right after the number, for example "+" or "%". */
        suffix: z.string().max(8).optional()
      })
    )
    .max(8)
});

export type StatsContent = z.infer<typeof statsSchema>;

export const statsDefaults: StatsContent = {
  items: [
    { label: 'Years of work', number: 8 },
    { label: 'Projects shipped', number: 40, suffix: '+' },
    { label: 'Happy clients', number: 25 },
    { label: 'Repeat clients', number: 90, suffix: '%' }
  ]
};
