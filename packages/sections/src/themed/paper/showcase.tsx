import type { VariantProps } from '@portfolioforge/engine';
import type { ShowcaseContent } from '../../showcase/schema';
import { PaperHeading, PaperPanel, paperWords } from './kit';
import { kindName } from './tier2-kit';
import { ShowcasePlate } from './showcase-plate';

/** A portfolio plate: a two-column grid, each entry with its kind as a kicker, a sans dateline and a comma line of tags. */
export default function PaperShowcase({ content, ctx }: VariantProps<ShowcaseContent>) {
  const w = paperWords(ctx);
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} title={kindName(ctx, 'showcase')} />
      <ShowcasePlate
        items={content.items}
        kinds={{ model: w.showcaseModel, app: w.showcaseApp }}
        newTab={ctx.strings.section.newTab}
      />
    </PaperPanel>
  );
}
