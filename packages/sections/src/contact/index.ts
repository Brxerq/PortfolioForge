import { defineSection } from '@portfolioforge/engine';
import { contactDefaults, contactSchema } from './schema';
import Classic from './variants/classic';

export const contact = defineSection({
  kind: 'contact',
  label: 'Contact',
  aiGuide:
    "A way for visitors to get in touch. The address and place come from the profile; this section only turns the form on or off, and the form needs the profile's email.",
  schema: contactSchema,
  defaults: contactDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
