import { defineSection } from '@portfolioforge/engine';
import { galleryDefaults, gallerySchema } from './schema';
import Classic from './variants/classic';

export const gallery = defineSection({
  kind: 'gallery',
  label: 'Gallery',
  aiGuide:
    "A set of pictures of the person's work. Good: pictures that show finished work, each with a short caption that says what it is and who it was for.",
  schema: gallerySchema,
  defaults: galleryDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
