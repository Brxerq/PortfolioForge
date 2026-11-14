import { defineSection } from '@portfolioforge/engine';
import { activityDefaults, activitySchema } from './schema';
import Classic from './variants/classic';

export const activity = defineSection({
  kind: 'activity',
  label: 'Activity',
  aiGuide:
    "A contribution graph drawn from a seed number, never fetched. Good: an end date like 2026-01-31 (the graph's last day) and, if the person has one, a link to their real profile as the source.",
  schema: activitySchema,
  defaults: activityDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
