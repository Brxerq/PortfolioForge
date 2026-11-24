import type { VariantProps } from '@portfolioforge/engine';
import type { ShowcaseContent } from '../../showcase/schema';
import { PaperHeading, PaperPanel, paperWords } from './kit';
import { ShowcasePlate } from './showcase-plate';

/** Classified ads of demos and models, as the open-source section draws its repositories. */
export default function PaperShowcase({ content, ctx }: VariantProps<ShowcaseContent>) {
  const w = paperWords(ctx);
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="showcase" />
      <ShowcasePlate
        items={content.items}
        kinds={{ model: w.showcaseModel, app: w.showcaseApp }}
        newTab={ctx.strings.section.newTab}
      />
    </PaperPanel>
  );
}
