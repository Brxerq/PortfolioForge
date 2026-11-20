import { z } from 'zod';
import { Href, ImageRef, MARKS } from '@portfolioforge/schema';

export const projectsSchema = z.strictObject({
  items: z
    .array(
      z.strictObject({
        /** Also the id of the row's text (<id>-text), so it must be unique on the page. */
        id: z.string().regex(/^[a-z][a-z0-9-]{0,39}$/, { message: 'Use lowercase letters, numbers and dashes' }),
        title: z.string().min(1).max(80).describe(MARKS),
        role: z.string().max(120),
        link: Href.optional(),
        logo: ImageRef.optional(),
        /** A picture of the site. It opens behind the row. */
        cover: ImageRef.optional(),
        description: z.string().max(1000).describe(MARKS).optional(),
        /** More pictures of the project. Small ones show under the description; a click opens one large. */
        gallery: z.array(ImageRef).max(24).optional(),
        skills: z.array(z.string().min(1).max(40)).max(20),
        /** Made for a client: listed apart, under "Websites for clients". */
        client: z.boolean(),
        /** A word to group by, like Branding. Filter buttons show when 2 or more differ. */
        category: z.string().min(1).max(40).optional()
      })
    )
    .max(40)
});

export type ProjectsContent = z.infer<typeof projectsSchema>;
export type ProjectItemData = ProjectsContent['items'][number];

export const projectsDefaults: ProjectsContent = { items: [] };
