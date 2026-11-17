import { defineSection } from '@portfolioforge/engine';
import { highlightsDefaults, highlightsSchema } from './schema';
import Classic from './variants/classic';

export const highlights = defineSection({
  kind: 'highlights',
  label: 'Highlights',
  aiGuide:
    "The person's own pictures of moments worth showing (a talk, a launch, an award), in a strip that flows across the page. Good: four or more pictures, each with a caption of a few words; a link only where there is a page about that moment.",
  schema: highlightsSchema,
  defaults: highlightsDefaults,
  variants: { classic: { label: 'Classic', Component: Classic } }
});
