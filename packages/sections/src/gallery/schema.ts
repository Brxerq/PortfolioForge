import { z } from 'zod';
import { ImageRef, MARKS } from '@portfolioforge/schema';

export const GALLERY_LAYOUTS = ['grid', 'masonry', 'carousel'] as const;

export const gallerySchema = z.strictObject({
  layout: z.enum(GALLERY_LAYOUTS),
  items: z
    .array(
      z.strictObject({
        image: ImageRef,
        /** Shown under the picture when it is open. */
        caption: z.string().max(200).describe(MARKS).optional(),
        /** A word to group by, like Logos. Filter buttons show when 2 or more differ. */
        category: z.string().min(1).max(40).optional()
      })
    )
    .max(100)
});

export type GalleryContent = z.infer<typeof gallerySchema>;

export const galleryDefaults: GalleryContent = {
  layout: 'grid',
  items: [
    { image: { asset: 'builtin:pixel-scene-alpine-lake' }, caption: 'Alpine lake' },
    { image: { asset: 'builtin:pixel-scene-rainy-city' }, caption: 'Rainy city' },
    { image: { asset: 'builtin:scene-coastal-lighthouse' }, caption: 'Coastal lighthouse' }
  ]
};
