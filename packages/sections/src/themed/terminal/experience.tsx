import type { VariantProps } from '@portfolioforge/engine';
import type { ExperienceContent } from '../../experience/schema';
import { GitLog } from './git-log';
import { Head, Screen, wordsOf } from './kit';

/**
 * `$ git log --graph`: each company a branch label `(company)`, each position a commit with a short hash, its title,
 * `start..end` and where; the description and highlights as the commit body; skills as a trailer line. No logos.
 */
export default function TerminalExperience({ content, ctx }: VariantProps<ExperienceContent>) {
  return (
    <Screen>
      <Head ctx={ctx} cmd="git" args="log --graph --company" />
      <GitLog
        id={ctx.headingId.replace(/-title$/, '')}
        content={content}
        t={ctx.strings.section}
        skills={wordsOf(ctx).skills}
        labels={{ more: ctx.strings.shell.showMore, less: ctx.strings.shell.showLess }}
        language={ctx.language}
      />
    </Screen>
  );
}
