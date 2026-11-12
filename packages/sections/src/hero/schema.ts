import { z } from 'zod';
import { Href } from '@portfolioforge/schema';

/** Name, headline, avatar and availability come from the profile; the hero adds the buttons. */
export const heroSchema = z.strictObject({
  showAvatar: z.boolean(),
  showAvailability: z.boolean(),
  ctas: z.array(z.strictObject({ label: z.string().min(1).max(40), href: Href })).max(2)
});

export type HeroContent = z.infer<typeof heroSchema>;

export const heroDefaults: HeroContent = { showAvatar: true, showAvailability: true, ctas: [] };
