import type { VariantProps } from '@portfolioforge/engine';
import type { OpenSourceContent } from '../../open-source/schema';
import { marks } from '../../hero/rich';
import { Out, Output, Step, wordsOf } from './tier2-kit';

/** The repositories as a timeline: the name a link, the description, its language as a tag and its docs link. */
export default function TerminalOpenSource({ content, ctx }: VariantProps<OpenSourceContent>) {
  const t = ctx.strings.section;
  return (
    <Output ctx={ctx}>
      <ol className="term-out term-log">
        {content.items.map((repo, index) => (
          <Step
            key={index}
            index={index}
            title={<Out href={repo.href} label={<bdi>{repo.name}</bdi>} newTab={t.newTab} />}
          >
            <p className="term-step-text" dir="auto">
              {marks(repo.description)}
            </p>
            {repo.language ? (
              <p className="term-trail">
                <span data-slot="tag">
                  <bdi>{repo.language}</bdi>
                </span>
              </p>
            ) : null}
            {repo.page ? (
              <p className="term-proj-link">
                <Out
                  href={repo.page}
                  label={
                    <>
                      {wordsOf(ctx).t2Docs}
                      <span className="sr-only">: {repo.name}</span>
                    </>
                  }
                  newTab={t.newTab}
                />
              </p>
            ) : null}
          </Step>
        ))}
      </ol>
    </Output>
  );
}
