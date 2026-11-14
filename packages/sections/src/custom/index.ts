import { defineSection } from '@portfolioforge/engine';
import { customDefaults, customSchema } from './schema';
import Classic from './variants/classic';

export const custom = defineSection({
  kind: 'custom',
  label: 'Custom section',
  aiGuide:
    'A free section for anything the other kinds do not cover. Good: a few short paragraphs split by a blank line (**bold**, *italic* and [link](https://...) allowed), an optional picture and up to four buttons.',
  schema: customSchema,
  defaults: customDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
