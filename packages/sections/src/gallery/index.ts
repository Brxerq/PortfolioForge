import { defineSection } from '@portfolioforge/engine';
import { galleryDefaults, gallerySchema } from './schema';
import Classic from './variants/classic';

export const gallery = defineSection({
  kind: 'gallery',
  label: 'Gallery',
  schema: gallerySchema,
  defaults: galleryDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
