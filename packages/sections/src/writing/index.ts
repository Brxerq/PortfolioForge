import { defineSection } from '@portfolioforge/engine';
import { writingDefaults, writingSchema } from './schema';
import Classic from './variants/classic';

export const writing = defineSection({
  kind: 'writing',
  label: 'Writing',
  aiGuide:
    'Posts and articles the person wrote, listed newest first. Good: the title, the link, a date like 2026-01-31 or 2026-01, a one-sentence summary and a few tags.',
  schema: writingSchema,
  defaults: writingDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
