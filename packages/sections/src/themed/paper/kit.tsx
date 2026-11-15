// The pieces every Paper layout shares (both tiers). Their look is in packages/themes/src/paper/paper.css.
import type { ComponentProps } from 'react';
import type { SectionContext } from '@portfolioforge/engine';
import type { SectionKind } from '@portfolioforge/schema';
import { cn } from '@portfolioforge/themes/classic';
import type { Words } from '@portfolioforge/themes/words/paper';

/**
 * The drop cap's class for a paragraph: only the first, and only when it runs to about three lines or more in a
 * column, so a one-line text never hangs on a large letter. Counts the visible text: link targets and ** do not.
 */
export const dropCap = (paragraph: string, index: number) =>
  index === 0 && paragraph.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\*/g, '').length >= 120
    ? 'pp-drop'
    : undefined;

/** The theme's own words, already in the page's language. */
export const paperWords = (ctx: SectionContext) => ctx.words as Words;

/** A section's block: `card` and the entrance key on its slot. */
export function PaperPanel({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="panel" className={cn('pp-panel', className)} {...props} />;
}

/**
 * A section heading: its number (01, 02 in page order, a CSS counter so it matches the contents row) above the
 * person's title in the serif. The title links to its own section.
 */
export function PaperHeading({ ctx, kind }: { ctx: SectionContext; kind: SectionKind }) {
  return (
    <header className="pp-head">
      <h2 id={ctx.headingId} data-slot="panel-title" dir="auto">
        <a href={`#${ctx.headingId.replace(/-title$/, '')}`}>{ctx.title ?? ctx.strings.sections[kind]}</a>
      </h2>
    </header>
  );
}

/** Tags run in with commas (look.style.tag 'mono'), or chips for the other options. */
export function RunIn({ items, className }: { items: string[]; className?: string }) {
  if (!items.length) return null;
  return (
    <ul dir="auto" className={cn('pp-runin', className)}>
      {items.map((item) => (
        <li key={item}>
          <span data-slot="tag">{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** A period as a dateline, `2022 – now`, in tabular figures: each date left to right, the range in the page's direction. */
export function Dates({ start, end, present }: { start?: string; end?: string; present: string }) {
  if (!start && !end) return null;
  return (
    // dir auto: a range of figures reads left to right on any page; a word such as "now" keeps the page's direction.
    <span className="pp-dates" dir="auto">
      {start ? <bdi dir="ltr">{start}</bdi> : null}
      {start ? ' – ' : ''}
      {end ? <bdi dir="ltr">{end}</bdi> : present}
    </span>
  );
}
