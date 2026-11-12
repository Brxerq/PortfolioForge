import { defineSection } from '@portfolioforge/engine';
import { servicesDefaults, servicesSchema } from './schema';
import Classic from './variants/classic';

export const services = defineSection({
  kind: 'services',
  label: 'Services',
  schema: servicesSchema,
  defaults: servicesDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
