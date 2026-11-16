import { z } from 'zod';

/** The address and the place come from the profile. The form needs the profile's email. */
export const contactSchema = z.strictObject({
  showForm: z.boolean(),
  /** Where the form posts to. Added in schema version 19. */
  form: z
    .strictObject({
      action: z
        .url({ protocol: /^https$/ })
        .max(500)
        .refine((u) => u.startsWith('https://'), { message: 'Start with https://' })
    })
    .optional()
});

export type ContactContent = z.infer<typeof contactSchema>;

export const contactDefaults: ContactContent = { showForm: true };
