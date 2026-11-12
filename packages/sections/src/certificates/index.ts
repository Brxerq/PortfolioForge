import { defineSection } from '@portfolioforge/engine';
import { certificatesDefaults, certificatesSchema } from './schema';
import Classic from './variants/classic';

export const certificates = defineSection({
  kind: 'certificates',
  label: 'Certificates',
  schema: certificatesSchema,
  defaults: certificatesDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
