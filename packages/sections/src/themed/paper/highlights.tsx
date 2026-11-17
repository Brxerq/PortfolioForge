import type { VariantProps } from '@portfolioforge/engine';
import { stripProps } from '../../highlights/entries';
import type { HighlightsContent } from '../../highlights/schema';
import { Strip } from '../../highlights/view';
import { PaperHeading, PaperPanel } from './kit';
import { kindName } from './tier2-kit';

/** A picture strip across the columns, under a running head. */
export default function PaperHighlights({ content, ctx }: VariantProps<HighlightsContent>) {
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="highlights" opener="running" />
      <Strip {...stripProps(content, ctx, ctx.title ?? kindName(ctx, 'highlights'))} />
    </PaperPanel>
  );
}
