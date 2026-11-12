import { defineSection } from '@portfolioforge/engine';
import { projectsDefaults, projectsSchema } from './schema';
import Classic from './variants/classic';

export const projects = defineSection({
  kind: 'projects',
  label: 'Projects',
  schema: projectsSchema,
  defaults: projectsDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
