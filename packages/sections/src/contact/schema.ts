import { z } from 'zod';

/** The address and the place come from the profile. The form needs the profile's email. */
export const contactSchema = z.strictObject({ showForm: z.boolean() });

export type ContactContent = z.infer<typeof contactSchema>;

export const contactDefaults: ContactContent = { showForm: true };
