import type { VariantProps } from '@portfolioforge/engine';
import { stripProps } from '../../highlights/entries';
import type { HighlightsContent } from '../../highlights/schema';
import { Strip } from '../../highlights/view';
import { Output } from './tier2-kit';

/** The pictures as one line of output that flows across the screen. */
export default function TerminalHighlights({ content, ctx }: VariantProps<HighlightsContent>) {
  return (
    <Output ctx={ctx}>
      <div className="term-out">
        <Strip {...stripProps(content, ctx, ctx.title ?? ctx.strings.sections.highlights ?? '')} />
      </div>
    </Output>
  );
}
