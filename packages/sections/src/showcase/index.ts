import { defineSection } from '@portfolioforge/engine';
import { showcaseDefaults, showcaseSchema } from './schema';
import Classic from './variants/classic';

export const showcase = defineSection({
  kind: 'showcase',
  label: 'Showcase',
  aiGuide:
    'Demos and models the person published. Good: a clear name, a short meta line like "Demo app · image to text", one or two sentences on what it does, and a few tags.',
  schema: showcaseSchema,
  defaults: showcaseDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
