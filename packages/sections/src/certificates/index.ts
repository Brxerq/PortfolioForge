import { defineSection } from '@portfolioforge/engine';
import { certificatesDefaults, certificatesSchema } from './schema';
import Classic from './variants/classic';

export const certificates = defineSection({
  kind: 'certificates',
  label: 'Certificates',
  aiGuide:
    'Certificates the person holds. Good: the full certificate name, the issuer, a short date like 2025 or May 2025, and a link to the page that proves it when there is one.',
  schema: certificatesSchema,
  defaults: certificatesDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
