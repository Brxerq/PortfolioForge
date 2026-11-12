import { z } from 'zod';

/** The links come from the profile; the section adds the palette row for visitors. */
export const socialsSchema = z.strictObject({ showPalette: z.boolean() });

export type SocialsContent = z.infer<typeof socialsSchema>;

export const socialsDefaults: SocialsContent = { showPalette: true };
