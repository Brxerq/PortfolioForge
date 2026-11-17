import { z } from 'zod';
import { Href, MARKS } from '@portfolioforge/schema';

export const openSourceSchema = z.strictObject({
  items: z
    .array(
      z.strictObject({
        name: z.string().min(1).max(80),
        /** The repository. Its path (owner/name) shows under the name. */
        href: Href,
        description: z.string().max(400).describe(MARKS),
        language: z.string().min(1).max(40),
        /** A web page for the work. It gets the arrow button. */
        page: Href.optional()
      })
    )
    .max(30)
});

export type OpenSourceContent = z.infer<typeof openSourceSchema>;

export const openSourceDefaults: OpenSourceContent = { items: [] };
