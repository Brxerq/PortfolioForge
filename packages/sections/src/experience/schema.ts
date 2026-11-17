import { z } from 'zod';
import { Href, ImageRef, MARKS } from '@portfolioforge/schema';

/** A month and year (03.2024) or a year (2024). */
const Period = z.string().regex(/^((0[1-9]|1[0-2])\.)?\d{4}$/, { message: 'Use 03.2024 or 2024' });

export const experienceSchema = z.strictObject({
  items: z
    .array(
      z.strictObject({
        /** Part of the anchor: #<section id>-<id>. */
        id: z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/, { message: 'Use lowercase letters, numbers and dashes' }),
        company: z.string().min(1).max(80).describe(MARKS),
        href: Href.optional(),
        logo: ImageRef.optional(),
        current: z.boolean(),
        /** Side work: listed apart, under "Part-time". */
        side: z.boolean(),
        positions: z
          .array(
            z.strictObject({
              title: z.string().min(1).max(120).describe(MARKS),
              start: Period,
              /** Left out while the job is still going. */
              end: Period.optional(),
              where: z.string().max(120).optional(),
              description: z.string().max(1000).describe(MARKS).optional(),
              highlights: z.array(z.string().min(1).max(300).describe(MARKS)).max(8),
              skills: z.array(z.string().min(1).max(40)).max(20)
            })
          )
          .min(1)
          .max(8)
      })
    )
    .max(30)
});

export type ExperienceContent = z.infer<typeof experienceSchema>;
export type ExperienceItemData = ExperienceContent['items'][number];

export const experienceDefaults: ExperienceContent = { items: [] };
