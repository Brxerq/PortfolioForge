import { defineSection } from '@portfolioforge/engine';
import { blogDefaults, blogSchema } from './schema';
import Classic from './variants/classic';

export const blog = defineSection({
  kind: 'blog',
  label: 'Blog',
  aiGuide:
    'Posts the person wrote, kept on the site itself: each has a card here and its own page at /blog/<slug>/. Good: a clear title, a slug of a few lowercase words with dashes, a date like 2026-01-31 or 2026-01, a one-sentence summary, a few tags, and a body of short blocks (paragraphs, "## " headings, "- " lists, "> " quotes, code between ``` lines). Never HTML.',
  schema: blogSchema,
  defaults: blogDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
