import { z } from 'zod';
import { Href, ImageRef, MARKS } from '@portfolioforge/schema';

export const certificatesSchema = z.strictObject({
  items: z
    .array(
      z.strictObject({
        name: z.string().min(1).max(160).describe(MARKS),
        issuer: z.string().min(1).max(80),
        /** Free text, for example "2025" or "May 2025". */
        date: z.string().max(20),
        /** The page that proves the certificate. */
        link: Href.optional(),
        logo: ImageRef.optional()
      })
    )
    .max(30)
});

export type CertificatesContent = z.infer<typeof certificatesSchema>;

export const certificatesDefaults: CertificatesContent = {
  items: [
    {
      name: 'Web Accessibility Specialist',
      issuer: 'Northwind Academy',
      date: '2025',
      link: 'https://example.com/certificates/accessibility',
      logo: { asset: 'builtin:mark-rings' }
    },
    { name: 'Cloud Foundations', issuer: 'Acme Labs', date: '2024' }
  ]
};
