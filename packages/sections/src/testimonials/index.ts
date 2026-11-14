import { defineSection } from '@portfolioforge/engine';
import { testimonialsDefaults, testimonialsSchema } from './schema';
import Classic from './variants/classic';

export const testimonials = defineSection({
  kind: 'testimonials',
  label: 'Testimonials',
  aiGuide:
    'Quotes from people the person worked with. Good: the real words of the quote, the name and the company; never invent a quote.',
  schema: testimonialsSchema,
  defaults: testimonialsDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
