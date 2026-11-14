import { defineSection } from '@portfolioforge/engine';
import { experienceDefaults, experienceSchema } from './schema';
import Classic from './variants/classic';

export const experience = defineSection({
  kind: 'experience',
  label: 'Experience',
  aiGuide:
    'Jobs the person has had, each with one or more positions. Good: dates like 03.2024 or 2024, no end while the job goes on, a short description, a few concrete highlights and the real skills used.',
  schema: experienceSchema,
  defaults: experienceDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
