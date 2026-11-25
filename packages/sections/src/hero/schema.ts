import { z } from 'zod';
import { GAME_IDS, Href, ImageRef } from '@portfolioforge/schema';

/** Name, headline, avatar and availability come from the profile; the hero adds the buttons. */
export const heroSchema = z.strictObject({
  showAvatar: z.boolean(),
  showAvailability: z.boolean(),
  ctas: z.array(z.strictObject({ label: z.string().min(1).max(40), href: Href })).max(2),
  /** A small game under the hero (schema version 4). Absent: no game. */
  game: z.enum(GAME_IDS).optional(),
  /** More games, shown as tabs above the field when there are 2 or more (schema version 12). */
  games: z.array(z.enum(GAME_IDS)).max(4).optional(),
  /** A landscape banner in place of the games. Removing it restores the saved game choices. */
  scene: ImageRef.optional(),
  /** A saying the person likes and who said it: Paper's front-page pull quote (schema version 33). */
  quote: z.strictObject({ text: z.string().min(1).max(300), by: z.string().max(80) }).optional()
});

export type HeroContent = z.infer<typeof heroSchema>;

export const heroDefaults: HeroContent = { showAvatar: true, showAvailability: true, ctas: [] };
