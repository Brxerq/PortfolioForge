import { defineSection } from '@portfolioforge/engine';
import { educationDefaults, educationSchema } from './schema';
import Classic from './variants/classic';

export const education = defineSection({
  kind: 'education',
  label: 'Education',
  aiGuide:
    'Schools and studies. Good: the school name, start and end (no end while still studying), the degree, a short description of what was studied, and the real skills learned.',
  schema: educationSchema,
  defaults: educationDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
