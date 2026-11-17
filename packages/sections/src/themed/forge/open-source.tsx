import { ArrowUpRightIcon } from 'lucide-react';
import type { VariantProps } from '@portfolioforge/engine';
import { Tag } from '@portfolioforge/themes/classic';
import { fill } from '../../fill';
import { marks } from '../../hero/rich';
import type { OpenSourceContent } from '../../open-source/schema';
import { Scene, SceneTitle, titleOf } from './tier2-scene';

/** "owner/name" from a repository link. A link that is not a web address shows as it is. */
const repoPath = (href: string) => (URL.canParse(href) ? new URL(href).pathname.replace(/^\/|\/$/g, '') : '') || href;

/** Each repository a row: its path at the start, the name, what it does and its language beside it. */
export default function ForgeOpenSource({ content, ctx }: VariantProps<OpenSourceContent>) {
  const t = ctx.strings.section;
  return (
    <Scene layout="open-source">
      <SceneTitle id={ctx.headingId} title={titleOf(ctx, 'open-source')} />
      <ul className="forge-rows">
        {content.items.map((r, i) => (
          <li key={i} data-pf-item={i} className="forge-row">
            <p className="forge-label forge-when">
              <bdi>{repoPath(r.href)}</bdi>
            </p>
            {/* The name with its site link at the line's end, as on the project cards. */}
            <div className="forge-proj-head">
              <h3 className="forge-title">
                <a href={r.href} target="_blank" rel="noopener noreferrer">
                  <bdi>{r.name}</bdi>
                  <span className="sr-only">{t.newTab}</span>
                </a>
              </h3>
              {r.page ? (
                <a
                  className="forge-ghost"
                  href={r.page}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={fill(t.openPageOf, { title: r.name })}
                >
                  {t.openSite} <ArrowUpRightIcon aria-hidden className="inline size-4 rtl:-scale-x-100" />
                </a>
              ) : null}
            </div>
            {r.description ? (
              <p className="forge-body" dir="auto">
                {marks(r.description)}
              </p>
            ) : null}
            <div className="fg-meta-row">
              <Tag>{r.language}</Tag>
            </div>
          </li>
        ))}
      </ul>
    </Scene>
  );
}
