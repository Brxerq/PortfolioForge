import { defineSection } from '@portfolioforge/engine';
import { testimonialsDefaults, testimonialsSchema } from './schema';
import Classic from './variants/classic';

export const testimonials = defineSection({
  kind: 'testimonials',
  label: 'Testimonials',
  schema: testimonialsSchema,
  defaults: testimonialsDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
