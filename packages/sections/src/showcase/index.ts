import { defineSection } from '@portfolioforge/engine';
import { showcaseDefaults, showcaseSchema } from './schema';
import Classic from './variants/classic';

export const showcase = defineSection({
  kind: 'showcase',
  label: 'Showcase',
  schema: showcaseSchema,
  defaults: showcaseDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
