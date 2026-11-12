import { z } from 'zod';
import { Href, ImageRef } from '@portfolioforge/schema';

/** A free section: a few paragraphs, an optional picture and up to four buttons. */
export const customSchema = z.strictObject({
  /** Paragraphs split by a blank line. Allows **bold**, *italic* and [link](https://…). */
  text: z.string().max(3000),
  image: ImageRef.optional(),
  buttons: z.array(z.strictObject({ label: z.string().min(1).max(40), href: Href })).max(4)
});

export type CustomContent = z.infer<typeof customSchema>;

export const customDefaults: CustomContent = { text: 'Write your own text here.', buttons: [] };
