import { defineSection } from '@portfolioforge/engine';
import { aboutDefaults, aboutSchema } from './schema';
import Classic from './variants/classic';

export const about = defineSection({
  kind: 'about',
  label: 'Overview',
  schema: aboutSchema,
  defaults: aboutDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
