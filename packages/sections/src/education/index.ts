import { defineSection } from '@portfolioforge/engine';
import { educationDefaults, educationSchema } from './schema';
import Classic from './variants/classic';

export const education = defineSection({
  kind: 'education',
  label: 'Education',
  schema: educationSchema,
  defaults: educationDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
