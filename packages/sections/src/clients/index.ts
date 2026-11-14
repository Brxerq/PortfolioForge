import { defineSection } from '@portfolioforge/engine';
import { clientsDefaults, clientsSchema } from './schema';
import Classic from './variants/classic';

export const clients = defineSection({
  kind: 'clients',
  label: 'Clients',
  aiGuide:
    "Where the person's clients are, on a dotted globe. Good: a home place and each client place with a short name, real latitude and longitude in degrees, and one sentence on the work done there.",
  schema: clientsSchema,
  defaults: clientsDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
