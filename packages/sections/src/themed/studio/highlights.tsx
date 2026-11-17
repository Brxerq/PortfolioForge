import type { VariantProps } from '@portfolioforge/engine';
import { stripProps } from '../../highlights/entries';
import type { HighlightsContent } from '../../highlights/schema';
import { Strip } from '../../highlights/view';
import { Board, titleOf } from './tier2-board';

/** The pictures as a running strip across the field. */
export default function StudioHighlights({ content, ctx }: VariantProps<HighlightsContent>) {
  return (
    <Board ctx={ctx} kind="highlights">
      <Strip {...stripProps(content, ctx, titleOf(ctx, 'highlights'))} />
    </Board>
  );
}
