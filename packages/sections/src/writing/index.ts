import { defineSection } from '@portfolioforge/engine';
import { writingDefaults, writingSchema } from './schema';
import Classic from './variants/classic';

export const writing = defineSection({
  kind: 'writing',
  label: 'Writing',
  schema: writingSchema,
  defaults: writingDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
