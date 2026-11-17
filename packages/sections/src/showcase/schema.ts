import { z } from 'zod';
import { Href, MARKS } from '@portfolioforge/schema';

export const showcaseSchema = z.strictObject({
  items: z
    .array(
      z.strictObject({
        name: z.string().min(1).max(80).describe(MARKS),
        href: Href,
        /** Picks the icon: a model (boxes) or a demo app (sparkles). */
        kind: z.enum(['model', 'app']),
        /** The small line under the name, for example "Demo app · image to text". */
        meta: z.string().max(120),
        description: z.string().max(400).describe(MARKS),
        tags: z.array(z.string().min(1).max(40)).max(12)
      })
    )
    .max(30)
});

export type ShowcaseContent = z.infer<typeof showcaseSchema>;

export const showcaseDefaults: ShowcaseContent = { items: [] };
