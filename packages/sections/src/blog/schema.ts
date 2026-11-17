import { z } from 'zod';
import { ImageRef, isRealDate, MARKS } from '@portfolioforge/schema';
import { BODY_FORMS } from './body';

/** The limits of a blog section, in one place (docs/BACKLOG.md, round 7). */
export const BLOG_LIMITS = { posts: 50, blocks: 200, block: 2000, body: 40000 } as const;

const Post = z.strictObject({
  title: z.string().min(1).max(160).describe(MARKS),
  /** The post's address: /blog/<slug>/. Checked like a section id, and one post only may have it. */
  slug: z
    .string()
    .regex(/^[a-z][a-z0-9-]{0,63}$/, { message: 'Use lowercase letters, numbers and dashes, starting with a letter' }),
  /** Year and month, or a full day. The posts are listed newest first. */
  date: z
    .string()
    .regex(/^(\d{4}-\d{2}-\d{2}|\d{4}-\d{2})$/, { message: 'Use a date like 2026-01-31 or 2026-01' })
    .refine(isRealDate, { message: 'This date does not exist' }),
  /** On the card, and the page's description for search engines and link previews. */
  summary: z.string().max(400).describe(MARKS).optional(),
  cover: ImageRef.optional(),
  tags: z.array(z.string().min(1).max(40)).max(12),
  /** A draft is kept in the file but is not listed and gets no page. */
  draft: z.boolean().optional(),
  /** Each block is at most one translated text, so it has that text's limit. */
  body: z
    .array(z.string().min(1).max(BLOG_LIMITS.block).describe(BODY_FORMS))
    .max(BLOG_LIMITS.blocks)
    .refine((blocks) => blocks.reduce((sum, b) => sum + b.length, 0) <= BLOG_LIMITS.body, {
      message: `Keep the post under ${BLOG_LIMITS.body} characters`
    })
});

/** Posts on the site itself: each has a card in the section and its own page. */
export const blogSchema = z
  .strictObject({ items: z.array(Post).max(BLOG_LIMITS.posts) })
  .superRefine((content, ctx) => {
    const seen = new Set<string>();
    content.items.forEach((post, i) => {
      if (seen.has(post.slug))
        ctx.addIssue({ code: 'custom', message: 'Another post has this slug', path: ['items', i, 'slug'] });
      seen.add(post.slug);
    });
  });

export type BlogContent = z.infer<typeof blogSchema>;
export type BlogPost = BlogContent['items'][number];

export const blogDefaults: BlogContent = {
  items: [
    {
      title: 'What I check before I ship',
      slug: 'before-i-ship',
      date: '2026-04-02',
      summary: 'A short list that has saved me from most bad Fridays.',
      cover: { asset: 'builtin:pixel-scene-rainy-city' },
      tags: ['Process', 'Quality'],
      body: [
        'Shipping is a habit, not an event. This is the list I run before every release at **Acme Labs**.',
        '## The list',
        '- The change does one thing\n- The tests say what broke, not only that something broke\n- Someone else has read it',
        '> If it is hard to roll back, it is not ready.',
        '### One command',
        'The whole check is one line, so nobody skips it:',
        '```\npnpm lint && pnpm test && pnpm build\n```',
        'More notes are on [example.com](https://example.com/notes).'
      ]
    },
    {
      title: 'Small pages load fast',
      slug: 'small-pages',
      date: '2025-12',
      summary: 'Three habits that keep a page light without a rewrite.',
      tags: ['Performance'],
      body: [
        'Most slow pages are slow for ==plain reasons==. Start with these.',
        '1. Send less JavaScript\n2. Size every picture\n3. Load the rest when it is needed',
        'None of this needs a new framework.'
      ]
    }
  ]
};
