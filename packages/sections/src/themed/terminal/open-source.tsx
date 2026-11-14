import type { VariantProps } from '@portfolioforge/engine';
import type { OpenSourceContent } from '../../open-source/schema';
import { fill } from '../../fill';
import { external, Key, Output, wordsOf } from './tier2-kit';

/** "owner/name" from a repository link. A link that is not a web address shows as it is. */
const repoPath = (href: string) => (URL.canParse(href) ? new URL(href).pathname.replace(/^\/|\/$/g, '') : '') || href;
/** The same language always gets the same of the five heat colours. */
const hue = (language: string) => [...language.toLowerCase()].reduce((n, c) => n + c.charCodeAt(0), 0) % 4;

/** `gh repo list --source`: a table, one repository per row: name, language with a coloured dot, description. */
export default function TerminalOpenSource({ content, ctx }: VariantProps<OpenSourceContent>) {
  const t = ctx.strings.section;
  const w = wordsOf(ctx);
  return (
    <Output ctx={ctx} kind="open-source" command="gh repo list --source">
      <div className="term2-list-tight">
        <p className="term2-row term2-repo term2-head" aria-hidden>
          <Key>{w.t2Name}</Key>
          <Key>{w.t2Language}</Key>
          <Key>{w.t2Description}</Key>
        </p>
        <ul className="term2-list-tight">
          {content.items.map((repo, index) => (
            <li key={index} data-pf-item={index} className="term2-row term2-repo">
              <div className="min-w-0">
                <h3 className="term2-name">
                  <a href={repo.href} {...external(repo.href)}>
                    {repo.name}
                    {repo.href.startsWith('https://') ? <span className="sr-only">{t.newTab}</span> : null}
                  </a>
                </h3>
                <bdi dir="ltr" className="term-dim term2-small term2-break">
                  {repoPath(repo.href)}
                </bdi>
              </div>
              <span data-slot="tag" className="term-meta">
                <span aria-hidden className="term2-dot" data-hue={hue(repo.language)}>
                  ●
                </span>{' '}
                {repo.language}
              </span>
              <p className="term-dim">
                {repo.description}
                {repo.page ? (
                  <>
                    {' '}
                    <a
                      href={repo.page}
                      className="pf-btn"
                      aria-label={fill(t.openPageOf, { title: repo.name })}
                      {...external(repo.page)}
                    >
                      {w.t2Docs}
                    </a>
                  </>
                ) : null}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </Output>
  );
}
