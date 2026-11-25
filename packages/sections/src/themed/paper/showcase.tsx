import type { VariantProps } from '@portfolioforge/engine';
import type { ShowcaseContent } from '../../showcase/schema';
import { isJoined, PaperHeading, PaperPanel, paperWords } from './kit';
import { ShowcasePlate } from './showcase-plate';

/** Classified ads of demos and models, as the open-source section draws its repositories. */
export default function PaperShowcase({ content, ctx }: VariantProps<ShowcaseContent>) {
  const w = paperWords(ctx);
  return (
    <PaperPanel>
      {/* Right after the open source, the demos are the Classifieds' second list, under a list head, as the reference. */}
      {isJoined(ctx) ? (
        <h2 id={ctx.headingId} data-slot="panel-title" className="pp-listhead" dir="auto">
          {ctx.title ?? ctx.strings.sections.showcase}
        </h2>
      ) : (
        <PaperHeading ctx={ctx} kind="showcase" />
      )}
      <ShowcasePlate
        items={content.items}
        kinds={{ model: w.showcaseModel, app: w.showcaseApp }}
        newTab={ctx.strings.section.newTab}
      />
    </PaperPanel>
  );
}
