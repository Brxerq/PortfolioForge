import { z } from 'zod';
import { Href, ImageRef, MARKS } from '@portfolioforge/schema';

/** The person's own pictures in one strip. Two or more flow across the page; one stands still. */
export const highlightsSchema = z.strictObject({
  items: z
    .array(
      z.strictObject({
        image: ImageRef,
        /** Under the picture, and under it when it is open. */
        caption: z.string().max(200).describe(MARKS).optional(),
        /** Where the caption leads when the picture is open. Another site only. */
        link: Href.refine((v) => v.startsWith('https://'), {
          message: 'Use a link that starts with https://'
        }).optional()
      })
    )
    .max(24)
});

export type HighlightsContent = z.infer<typeof highlightsSchema>;

export const highlightsDefaults: HighlightsContent = {
  items: [
    { image: { asset: 'builtin:pixel-scene-alpine-lake' }, caption: 'Team week by the lake' },
    { image: { asset: 'builtin:pixel-scene-rainy-city' }, caption: 'Launch night at Acme Labs' },
    {
      image: { asset: 'builtin:scene-coastal-lighthouse' },
      caption: 'A talk at the Northwind meetup',
      link: 'https://example.com/talks/northwind'
    },
    { image: { asset: 'builtin:pixel-scene-desert-sunset' }, caption: 'Hack day, last light' }
  ]
};
