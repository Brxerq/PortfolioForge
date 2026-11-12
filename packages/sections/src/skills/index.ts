import { defineSection } from '@portfolioforge/engine';
import { skillsDefaults, skillsSchema } from './schema';
import Classic from './variants/classic';

export const skills = defineSection({
  kind: 'skills',
  label: 'Skills',
  schema: skillsSchema,
  defaults: skillsDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
