import { defineSection } from '@portfolioforge/engine';
import { statsDefaults, statsSchema } from './schema';
import Classic from './variants/classic';

export const stats = defineSection({
  kind: 'stats',
  label: 'Stats',
  aiGuide:
    "A few numbers about the person's work. Good: two to four true numbers with short labels, and a suffix like + or % only where it fits.",
  schema: statsSchema,
  defaults: statsDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
