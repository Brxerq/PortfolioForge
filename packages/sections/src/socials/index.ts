import { defineSection } from '@portfolioforge/engine';
import { socialsDefaults, socialsSchema } from './schema';
import Classic from './variants/classic';

export const socials = defineSection({
  kind: 'socials',
  label: 'Social links',
  schema: socialsSchema,
  defaults: socialsDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
