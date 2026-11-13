import { defineSection } from '@portfolioforge/engine';
import { heroDefaults, heroSchema } from './schema';
import Centered from './variants/a-centered';
import Split from './variants/b-split';
import Editorial from './variants/c-editorial';
import Classic from './variants/d-classic';
import './hero.css';
import './games/games.css';

export const hero = defineSection({
  kind: 'hero',
  label: 'Hero',
  schema: heroSchema,
  defaults: heroDefaults,
  variants: {
    centered: { label: 'Centred big type', Component: Centered },
    split: { label: 'Split with avatar', Component: Split },
    editorial: { label: 'Editorial', Component: Editorial },
    classic: { label: 'Classic', Component: Classic }
  },
  editor: () => import('./editor')
});
