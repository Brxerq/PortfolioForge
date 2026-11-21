// The pieces every Paper layout shares (both tiers). Their look is in packages/themes/src/paper/paper.css.
import type { ComponentProps, ReactNode } from 'react';
import type { SectionContext } from '@portfolioforge/engine';
import type { SectionKind } from '@portfolioforge/schema';
import { cn } from '@portfolioforge/themes/classic';
import type { Words } from '@portfolioforge/themes/words/paper';

/**
 * The drop cap's class for a paragraph: only the first, and only when it runs to about three lines or more in a
 * column, so a one-line text never hangs on a large letter. Counts the visible text: link targets, ** and == do not.
 */
export const dropCap = (paragraph: string, index: number) =>
  index === 0 && paragraph.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\*|==/g, '').length >= 120
    ? 'pp-drop'
    : undefined;

/** The theme's own words, already in the page's language. */
export const paperWords = (ctx: SectionContext) => ctx.words as Words;

/** A section's block: `card` and the entrance key on its slot. */
export function PaperPanel({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="panel" className={cn('pp-panel', className)} {...props} />;
}

/**
 * How wide a section's body runs under its head on a wide screen: in the text column beside an empty margin
 * (margin, the default) or across the whole sheet (running, centred). Tier 2 layouts also key their own rules on it.
 */
export type Opener = 'margin' | 'running' | 'centred';

/**
 * A section heading, one style for every section: a heavy rule over it, the person's title in the serif on the start
 * side, linked to its own section, and an optional small kicker (a count) on the end side. `opener` stays as a hook
 * for the layouts' own rules.
 */
export function PaperHeading({
  ctx,
  kind,
  opener = 'margin',
  kicker
}: {
  ctx: SectionContext;
  kind: SectionKind;
  opener?: Opener;
  kicker?: ReactNode;
}) {
  return (
    <header className="pp-head" data-opener={opener}>
      <h2 id={ctx.headingId} data-slot="panel-title" dir="auto">
        <a href={`#${ctx.headingId.replace(/-title$/, '')}`}>{ctx.title ?? ctx.strings.sections[kind]}</a>
      </h2>
      {kicker ? <p className="pp-kicker pp-head-kicker">{kicker}</p> : null}
    </header>
  );
}

/** The kicker of a list section: how many entries it has, in the page's own figures; none for an empty list. */
export const entries = (ctx: SectionContext, n: number) =>
  n ? paperWords(ctx).entries.replace('{n}', new Intl.NumberFormat(ctx.language).format(n)) : undefined;

/** A config date ("03.2023" or "2023") in the page's language: "Mar 2023"; a year or any other text as it is. */
export function dateText(date: string, language: string) {
  const m = /^(\d{2})\.(\d{4})$/.exec(date);
  if (!m) return date;
  return new Intl.DateTimeFormat(language, { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(Date.UTC(Number(m[2]), Number(m[1]) - 1, 1))
  );
}

/** Tags run in with commas (look.style.tag 'mono'), or chips for the other options. */
export function RunIn({ items, className }: { items: string[]; className?: string }) {
  if (!items.length) return null;
  return (
    // data-latin: Latin-script tags keep the Latin comma on an RTL page.
    <ul
      dir="auto"
      className={cn('pp-runin', className)}
      data-latin={items.every((t) => !/[^\p{Script=Latin}\p{N}\p{P}\p{S}\s]/u.test(t)) ? '' : undefined}
    >
      {items.map((item, j) => (
        <li key={j}>
          <span data-slot="tag">{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** A period as a dateline, `Jun 2021 – now`, in tabular figures and the page's own month names. */
export function Dates({
  start,
  end,
  present,
  language
}: {
  start?: string;
  end?: string;
  present: string;
  language: string;
}) {
  if (!start && !end) return null;
  return (
    // dir auto: each date is isolated; a word such as "now" keeps the page's direction.
    <span className="pp-dates" dir="auto">
      {start ? <bdi>{dateText(start, language)}</bdi> : null}
      {start ? ' – ' : ''}
      {end ? <bdi>{dateText(end, language)}</bdi> : present}
    </span>
  );
}

/** "Filed under" and the tags run in after it, in one italic line. */
export function Filed({ items, label }: { items: string[]; label: string }) {
  if (!items.length) return null;
  return (
    <div className="pp-filed">
      <span>{label}</span> <RunIn items={items} />
    </div>
  );
}
