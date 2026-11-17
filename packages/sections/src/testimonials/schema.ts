import { z } from 'zod';
import { MARKS } from '@portfolioforge/schema';

export const testimonialsSchema = z.strictObject({
  items: z
    .array(
      z.strictObject({
        name: z.string().min(1).max(80),
        company: z.string().max(80),
        quote: z.string().min(1).max(800).describe(MARKS)
      })
    )
    .max(12)
});

export type TestimonialsContent = z.infer<typeof testimonialsSchema>;

export const testimonialsDefaults: TestimonialsContent = { items: [] };
