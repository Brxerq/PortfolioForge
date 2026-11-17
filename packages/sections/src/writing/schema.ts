import { z } from 'zod';
import { Href, ImageRef, isRealDate, MARKS } from '@portfolioforge/schema';

export const writingSchema = z.strictObject({
  items: z
    .array(
      z.strictObject({
        title: z.string().min(1).max(160).describe(MARKS),
        link: Href,
        /** Year and month, or a full day. The posts are listed newest first. */
        date: z
          .string()
          .regex(/^(\d{4}-\d{2}-\d{2}|\d{4}-\d{2})$/, { message: 'Use a date like 2026-01-31 or 2026-01' })
          .refine(isRealDate, { message: 'This date does not exist' }),
        summary: z.string().max(400).describe(MARKS).optional(),
        cover: ImageRef.optional(),
        tags: z.array(z.string().min(1).max(40)).max(12)
      })
    )
    .max(40)
});

export type WritingContent = z.infer<typeof writingSchema>;

export const writingDefaults: WritingContent = {
  items: [
    {
      title: 'What a design system costs after year one',
      link: 'https://example.com/blog/design-system-costs',
      date: '2026-03-14',
      summary: 'The work that starts when the first version ships: upgrades, requests and saying no.',
      cover: { asset: 'builtin:pixel-scene-rainy-city' },
      tags: ['Design systems', 'Teams']
    },
    {
      title: 'Faster pages with less JavaScript',
      link: 'https://example.com/blog/less-javascript',
      date: '2025-11',
      summary: 'Three changes that cut the load time of a shop page in half.',
      tags: ['Performance']
    }
  ]
};
