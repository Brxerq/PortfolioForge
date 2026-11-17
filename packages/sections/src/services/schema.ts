import { z } from 'zod';
import { Href, MARKS } from '@portfolioforge/schema';

/** A short list of its own: the about section's icon map is not exported. The names match its names. */
export const SERVICE_ICONS = [
  'code',
  'design',
  'writing',
  'phone',
  'server',
  'data',
  'shield',
  'rocket',
  'tools',
  'people',
  'cloud',
  'idea'
] as const;

export const servicesSchema = z.strictObject({
  items: z
    .array(
      z.strictObject({
        title: z.string().min(1).max(80).describe(MARKS),
        description: z.string().min(1).max(400).describe(MARKS),
        icon: z.enum(SERVICE_ICONS).optional(),
        /** Free text, for example "From $900" or "Per day". */
        price: z.string().max(40).optional(),
        link: Href.optional()
      })
    )
    .max(12)
});

export type ServicesContent = z.infer<typeof servicesSchema>;

export const servicesDefaults: ServicesContent = {
  items: [
    {
      title: 'Websites',
      description: 'A fast site that is easy to change, from the first sketch to the launch.',
      icon: 'code',
      price: 'From $1,500',
      link: 'https://example.com/services/websites'
    },
    {
      title: 'Design reviews',
      description: 'A written review of your product with the ten changes that matter most.',
      icon: 'design',
      price: '$400'
    },
    {
      title: 'Team workshops',
      description: 'One day with your team on accessibility or performance, with your own code.',
      icon: 'people'
    }
  ]
};
