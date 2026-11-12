import { defineSection } from '@portfolioforge/engine';
import { statsDefaults, statsSchema } from './schema';
import Classic from './variants/classic';

export const stats = defineSection({
  kind: 'stats',
  label: 'Stats',
  schema: statsSchema,
  defaults: statsDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
