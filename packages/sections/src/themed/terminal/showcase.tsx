import type { VariantProps } from '@portfolioforge/engine';
import type { ShowcaseContent } from '../../showcase/schema';
import { ShowcaseResponses } from './showcase-view';
import { Output, wordsOf } from './tier2-kit';

/** One HTTP response per demo, in one column. */
export default function TerminalShowcase({ content, ctx }: VariantProps<ShowcaseContent>) {
  return (
    <Output ctx={ctx} kind="showcase" command="curl -sI showcase/*">
      <ShowcaseResponses
        {...content}
        t={ctx.strings.section}
        more={ctx.strings.shell.showMore}
        less={ctx.strings.shell.showLess}
        w={wordsOf(ctx)}
      />
    </Output>
  );
}
