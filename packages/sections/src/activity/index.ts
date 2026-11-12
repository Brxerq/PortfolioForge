import { defineSection } from '@portfolioforge/engine';
import { activityDefaults, activitySchema } from './schema';
import Classic from './variants/classic';

export const activity = defineSection({
  kind: 'activity',
  label: 'Activity',
  schema: activitySchema,
  defaults: activityDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
