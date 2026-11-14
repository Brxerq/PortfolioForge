import type { VariantProps } from '@portfolioforge/engine';
import type { ShowcaseContent } from '../../showcase/schema';
import { PaperHeading, words } from './tier2-kit';
import { ShowcasePlate } from './showcase-plate';

/** A portfolio plate: a two-column grid, each entry with its kind as a kicker, a sans dateline and a comma line of tags. */
export default function PaperShowcase({ content, ctx }: VariantProps<ShowcaseContent>) {
  const w = words(ctx);
  return (
    <div data-slot="panel" className="p2">
      <PaperHeading ctx={ctx} kind="showcase" />
      <ShowcasePlate
        items={content.items}
        kinds={{ model: w.showcaseModel, app: w.showcaseApp }}
        newTab={ctx.strings.section.newTab}
      />
    </div>
  );
}
