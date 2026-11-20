import { defineSection } from '@portfolioforge/engine';
import { activityDefaults, activitySchema } from './schema';
import Classic from './variants/classic';

export const activity = defineSection({
  kind: 'activity',
  label: 'Activity',
  aiGuide:
    "A contribution graph: the person's real public GitHub year when `github` is there (copied by the builder's Get from GitHub button; never write or change `github` yourself), else made up from a seed number. Good: an end date like 2026-01-31 (the graph's last day) and, if the person has one, a link to their real profile as the source.",
  schema: activitySchema,
  defaults: activityDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
