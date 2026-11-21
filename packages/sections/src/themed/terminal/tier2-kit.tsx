// Small helpers for Terminal's Tier 2 layouts, on top of the theme's section kit (./kit.tsx).
import type { ReactNode } from 'react';
import type { SectionContext } from '@portfolioforge/engine';
import type { Words } from '@portfolioforge/themes/words/terminal';
import { isHttps } from '@portfolioforge/schema/marks';
import { Head, Screen } from './kit';

/** A link to another site opens in a new tab. */
export const external = (href: string | undefined) =>
  isHttps(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {};

/** One section as `$ cat <title>`, then the output (each child one line block). */
export function Output({ ctx, children }: { ctx: SectionContext; children: ReactNode }) {
  return (
    <Screen className="term2">
      <Head ctx={ctx} />
      {children}
    </Screen>
  );
}

/** Terminal's words in the page's language. */
export const wordsOf = (ctx: SectionContext) => ctx.words as Words;

/**
 * One entry of the timeline the author's page draws for its experience: a dot on the line, the title in the entry's
 * colour with `when` dim beside it, then the rest. Put several in an `ol.term-out.term-log`.
 */
export function Step({
  index,
  title,
  when,
  children
}: {
  index: number;
  title: ReactNode;
  when?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <li data-pf-item={index} data-slot="panel" className="term-co term-block">
      <div className="term-step">
        <span className="term-dot rail-nodes" aria-hidden />
        <div className="term-step-top">
          <h3 className="term-step-title">{title}</h3>
          {when ? <p className="term-when">{when}</p> : null}
        </div>
        {children}
      </div>
    </li>
  );
}

/** A link out of the page, its new tab said aloud. */
export function Out({ href, label, newTab }: { href: string; label: ReactNode; newTab: string }) {
  return (
    <a href={href} {...external(href)}>
      {label}
      {isHttps(href) ? <span className="sr-only">{newTab}</span> : null}
    </a>
  );
}
