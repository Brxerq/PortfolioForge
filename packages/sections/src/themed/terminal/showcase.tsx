import type { VariantProps } from '@portfolioforge/engine';
import { plain } from '@portfolioforge/schema/marks';
import type { ShowcaseContent } from '../../showcase/schema';
import { fill } from '../../fill';
import { marks } from '../../hero/rich';
import { More } from './more';
import { Output, Step, wordsOf } from './tier2-kit';
import { folds } from '../../folds';

/** As many as Classic shows before its "Show more". */
const MAX = 3;

/** The demos as the experience timeline: the name (its link), what it is dim beside it, the text and the tags. */
export default function TerminalShowcase({ content, ctx }: VariantProps<ShowcaseContent>) {
  const t = ctx.strings.section;
  const w = wordsOf(ctx);
  const rows = content.items.map((item, index) => (
    <Step
      key={index}
      index={index}
      title={
        <a
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={fill(t.openProject, { title: plain(item.name) })}
        >
          <bdi>{marks(item.name)}</bdi>
        </a>
      }
      when={<bdi>{item.meta || (item.kind === 'model' ? w.t2KindModel : w.t2KindApp)}</bdi>}
    >
      {item.description ? (
        <p className="term-step-text" dir="auto">
          {marks(item.description)}
        </p>
      ) : null}
      {item.tags.length ? (
        <p className="term-trail">
          {item.tags.map((tag, j) => (
            <span key={j} data-slot="tag">
              {tag}
            </span>
          ))}
        </p>
      ) : null}
    </Step>
  ));
  return (
    <Output ctx={ctx}>
      <More
        className="term-out term-log"
        max={folds(ctx, content) ? MAX : Infinity}
        items={rows}
        labels={{ more: w.more, less: ctx.strings.shell.showLess }}
      />
    </Output>
  );
}
