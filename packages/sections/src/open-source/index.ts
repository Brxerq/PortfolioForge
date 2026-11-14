import { defineSection } from '@portfolioforge/engine';
import { openSourceDefaults, openSourceSchema } from './schema';
import Classic from './variants/classic';

export const openSource = defineSection({
  kind: 'open-source',
  label: 'Open source',
  aiGuide:
    "Open-source repositories the person made or works on. Good: the repository link, one or two sentences on what it does and the person's part in it, and its main language.",
  schema: openSourceSchema,
  defaults: openSourceDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
