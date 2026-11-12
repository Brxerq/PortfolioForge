import { defineSection } from '@portfolioforge/engine';
import { clientsDefaults, clientsSchema } from './schema';
import Classic from './variants/classic';

export const clients = defineSection({
  kind: 'clients',
  label: 'Clients',
  schema: clientsSchema,
  defaults: clientsDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
