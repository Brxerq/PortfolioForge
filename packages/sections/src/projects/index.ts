import { defineSection } from '@portfolioforge/engine';
import { projectsDefaults, projectsSchema } from './schema';
import Classic from './variants/classic';

export const projects = defineSection({
  kind: 'projects',
  label: 'Projects',
  aiGuide:
    "Projects the person built. Good: a clear title, one or two sentences on what it does and the person's part in it, and the real skills used.",
  schema: projectsSchema,
  defaults: projectsDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
