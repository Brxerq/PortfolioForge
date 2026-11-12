import { defineSection } from '@portfolioforge/engine';
import { customDefaults, customSchema } from './schema';
import Classic from './variants/classic';

export const custom = defineSection({
  kind: 'custom',
  label: 'Custom section',
  schema: customSchema,
  defaults: customDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
