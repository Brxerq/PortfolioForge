import { defineSection } from '@portfolioforge/engine';
import { contactDefaults, contactSchema } from './schema';
import Classic from './variants/classic';

export const contact = defineSection({
  kind: 'contact',
  label: 'Contact',
  schema: contactSchema,
  defaults: contactDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
