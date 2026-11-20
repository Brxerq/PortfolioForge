import { z } from 'zod';
import { Href, MARKS } from '@portfolioforge/schema';

/** The first four came with schema version 1; the rest were added in version 2. */
export const ABOUT_ICONS = [
  'code',
  'idea',
  'work',
  'study',
  'rocket',
  'heart',
  'camera',
  'music',
  'design',
  'writing',
  'globe',
  'people',
  'award',
  'book',
  'coffee',
  'travel',
  'game',
  'mic',
  'server',
  'data',
  'phone',
  'shield',
  'lab',
  'language',
  'tools',
  'brain',
  'cloud',
  'nature',
  'building',
  'star'
] as const;

/** One line of the overview: "text @ place", with an icon. Location, email and availability come from the profile. */
export const aboutSchema = z.strictObject({
  items: z
    .array(
      z.strictObject({
        icon: z.enum(ABOUT_ICONS),
        text: z.string().min(1).max(120).describe(MARKS),
        at: z.strictObject({ label: z.string().min(1).max(80).describe(MARKS), href: Href.optional() }).optional()
      })
    )
    .max(8),
  showLocation: z.boolean(),
  /** Off at first: the contact section shows the email, so the page says it once unless the person wants it here too. */
  showEmail: z.boolean(),
  showAvailability: z.boolean()
});

export type AboutContent = z.infer<typeof aboutSchema>;

export const aboutDefaults: AboutContent = { items: [], showLocation: true, showEmail: false, showAvailability: true };
