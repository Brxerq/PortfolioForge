import { defineSection } from '@portfolioforge/engine';
import { socialsDefaults, socialsSchema } from './schema';
import Classic from './variants/classic';

export const socials = defineSection({
  kind: 'socials',
  label: 'Social links',
  aiGuide:
    "The person's social links. The links come from the profile; this section only shows or hides the palette row for visitors.",
  schema: socialsSchema,
  defaults: socialsDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
