import { defineSection } from '@portfolioforge/engine';
import { openSourceDefaults, openSourceSchema } from './schema';
import Classic from './variants/classic';

export const openSource = defineSection({
  kind: 'open-source',
  label: 'Open source',
  schema: openSourceSchema,
  defaults: openSourceDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
