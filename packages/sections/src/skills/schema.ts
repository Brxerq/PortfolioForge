import { z } from 'zod';

/** Skills in page order. Each new `group` name starts a new row. */
export const skillsSchema = z.strictObject({
  items: z.array(z.strictObject({ name: z.string().min(1).max(40), group: z.string().min(1).max(40) })).max(80)
});

export type SkillsContent = z.infer<typeof skillsSchema>;

export const skillsDefaults: SkillsContent = { items: [] };
