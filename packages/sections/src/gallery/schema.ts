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
        caption: z.string().max(200).describe(MARKS).optional()
      })
    )
    .max(24)
});

export type GalleryContent = z.infer<typeof gallerySchema>;

export const galleryDefaults: GalleryContent = {
  layout: 'grid',
  items: [
    { image: { asset: 'builtin:cover-landing' }, caption: 'Landing page for Acme Labs' },
    { image: { asset: 'builtin:cover-dashboard' }, caption: 'Dashboard for Northwind' },
    { image: { asset: 'builtin:cover-shop' }, caption: 'Shop front' }
  ]
};
