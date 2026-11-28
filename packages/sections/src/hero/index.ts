import { defineSection } from '@portfolioforge/engine';
import { heroDefaults, heroSchema } from './schema';
import Centered from './variants/a-centered';
import Split from './variants/b-split';
import Editorial from './variants/c-editorial';
import Classic from './variants/d-classic';
import './hero.css';
import './games/games.css';
import './games/pads.css';

export const hero = defineSection({
  kind: 'hero',
  label: 'Hero',
  aiGuide:
    "The top of the page: the person's name, headline and a short bio, with up to two buttons. Good: a headline of a few words on what the person does, and two or three short bio paragraphs in their own words. No invented facts.",
  schema: heroSchema,
  defaults: heroDefaults,
  variants: {
    centered: { label: 'Centred big type', Component: Centered },
    split: { label: 'Split with avatar', Component: Split },
    editorial: { label: 'Editorial', Component: Editorial },
    classic: { label: 'Classic', Component: Classic }
  }
  // Its form is the builder's own (apps/builder/components/hero-editor.tsx), in the builder's language.
});
