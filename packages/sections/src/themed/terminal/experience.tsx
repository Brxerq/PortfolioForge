import type { VariantProps } from '@portfolioforge/engine';
import type { ExperienceContent } from '../../experience/schema';
import { Head, Screen, wordsOf } from './kit';
import { ExperienceLog } from './timeline';
import { folds } from '../../folds';

/**
 * `$ cat experience.log`: a timeline, each position a dot with `title — company` in its company's colour and the dates
 * beside it; the description, highlights and skills under it. No logos.
 */
export default function TerminalExperience({ content, ctx }: VariantProps<ExperienceContent>) {
  return (
    <Screen>
      <Head ctx={ctx} file={(name) => `${name}.log`} />
      <ExperienceLog
        id={ctx.headingId.replace(/-title$/, '')}
        content={content}
        t={ctx.strings.section}
        labels={{ more: wordsOf(ctx).more, less: ctx.strings.shell.showLess }}
        language={ctx.language}
        fold={folds(ctx, content)}
      />
    </Screen>
  );
}
