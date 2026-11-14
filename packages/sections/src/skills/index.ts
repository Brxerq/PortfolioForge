import { defineSection } from '@portfolioforge/engine';
import { skillsDefaults, skillsSchema } from './schema';
import Classic from './variants/classic';

export const skills = defineSection({
  kind: 'skills',
  label: 'Skills',
  aiGuide:
    "The person's skills, in groups such as Languages or Tools. Good: real skills only, in page order, with a few clear group names; each new group name starts a new row.",
  schema: skillsSchema,
  defaults: skillsDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
