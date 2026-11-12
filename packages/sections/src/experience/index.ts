import { defineSection } from '@portfolioforge/engine';
import { experienceDefaults, experienceSchema } from './schema';
import Classic from './variants/classic';

export const experience = defineSection({
  kind: 'experience',
  label: 'Experience',
  schema: experienceSchema,
  defaults: experienceDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
