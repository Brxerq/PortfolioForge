import { z } from 'zod';
import { ImageRef } from '@portfolioforge/schema';

export const educationSchema = z.strictObject({
  items: z
    .array(
      z.strictObject({
        school: z.string().min(1).max(120),
        /** A wide mark (2:1). Without one the row shows a cap icon. */
        logo: ImageRef.optional(),
        start: z.string().max(12).optional(),
        /** Left out while still studying. */
        end: z.string().max(12).optional(),
        degree: z.string().max(160).optional(),
        /** Opens under the row on a click. */
        description: z.string().max(1500).optional(),
        open: z.boolean(),
        skills: z.array(z.string().min(1).max(40)).max(20)
      })
    )
    .max(20),
  certifications: z
    .array(
      z.strictObject({ title: z.string().min(1).max(160), by: z.string().min(1).max(80), date: z.string().max(20) })
    )
    .max(30)
});

export type EducationContent = z.infer<typeof educationSchema>;
export type EducationItemData = EducationContent['items'][number];

export const educationDefaults: EducationContent = { items: [], certifications: [] };
