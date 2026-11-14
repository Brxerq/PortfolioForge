import { defineSection } from '@portfolioforge/engine';
import { servicesDefaults, servicesSchema } from './schema';
import Classic from './variants/classic';

export const services = defineSection({
  kind: 'services',
  label: 'Services',
  aiGuide:
    'Work the person offers to clients. Good: a short title, one or two sentences on what the client gets, and a price only if the person gave one.',
  schema: servicesSchema,
  defaults: servicesDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
