// The pieces every Paper layout shares (both tiers). Their look is in packages/themes/src/paper/paper.css.
import type { ComponentProps } from 'react';
import type { SectionContext } from '@portfolioforge/engine';
import type { SectionKind } from '@portfolioforge/schema';
import { cn } from '@portfolioforge/themes/classic';
import { joinedByNext, joinsPrevious, PAPER_JOINS } from '@portfolioforge/themes/joins';
import type { Words } from '@portfolioforge/themes/words/paper';

/**
 * The drop cap's class for a paragraph: only the first, and only when it runs to about three lines or more in a
 * column, so a one-line text never hangs on a large letter. Counts the visible text: link targets, ** and == do not.
 */
export const dropCap = (paragraph: string, index: number) =>
  // ::first-letter takes the mark after the letter too: "I'm" sinks "I'", as the reference does.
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
 * How wide a section's body runs under its head: a hook for the layouts' own rules (Tier 2 keys on it). Every body
 * runs across the whole sheet.
 */
export type Opener = 'margin' | 'running' | 'centred';

/** Kinds without a head of their own: the letters skip them, as the shell's index does (paper/shell.tsx). */
const UNTITLED: SectionKind[] = ['hero', 'socials', 'about'];

/**
 * The section's letter, as the index strip letters them: A is the front page when the page has a hero, then B, C … in
 * the order of the titled sections. A section that joins the one before it (joins.ts) has none.
 */
export function sectionLetter(ctx: Pick<SectionContext, 'headingId' | 'sections'>) {
  const id = ctx.headingId.replace(/-title$/, '');
  const front = ctx.sections.some((s) => s.kind === 'hero') ? 1 : 0;
  const i = ctx.sections
    .filter((s, n, all) => !UNTITLED.includes(s.kind) && !joinsPrevious(PAPER_JOINS, all, n))
    .findIndex((s) => s.id === id);
  if (i < 0) return undefined;
  const at = i + front;
  return at < 26 ? String.fromCharCode(65 + at) : String(at + 1);
}

const placeOf = (ctx: Pick<SectionContext, 'headingId' | 'sections'>) =>
  ctx.sections.findIndex((s) => s.id === ctx.headingId.replace(/-title$/, ''));

/** True when this section is drawn as part of the one before it (joins.ts): a list head, no letter or index entry. */
export const isJoined = (ctx: Pick<SectionContext, 'headingId' | 'sections'>) =>
  joinsPrevious(PAPER_JOINS, ctx.sections, placeOf(ctx));

/** True when the next section is drawn as part of this one: this one's list then takes a head of its kind's name. */
export const hasJoined = (ctx: Pick<SectionContext, 'headingId' | 'sections'>) =>
  joinedByNext(PAPER_JOINS, ctx.sections, placeOf(ctx));

/**
 * A section head, one style for every section: a heavy rule over it, the person's title in the serif on the start
 * side, linked to its own section, the section's letter on the end side (decoration: the index says it), then a thin
 * rule. `opener` stays as a hook for the layouts' own rules.
 */
export function PaperHeading({
  ctx,
  kind,
  opener = 'running'
}: {
  ctx: SectionContext;
  kind: SectionKind;
  opener?: Opener;
}) {
  const letter = sectionLetter(ctx);
  return (
    <header className="pp-head" data-opener={opener}>
      <h2 id={ctx.headingId} data-slot="panel-title" dir="auto">
        <a href={`#${ctx.headingId.replace(/-title$/, '')}`}>{ctx.title ?? ctx.strings.sections[kind]}</a>
      </h2>
      {letter ? (
        <span aria-hidden className="pp-folio">
          {letter}
        </span>
      ) : null}
    </header>
  );
}

/** A link that leaves the page opens in a new tab. */
export const away = (href: string) =>
  /^https:/i.test(href) ? ({ target: '_blank', rel: 'noopener noreferrer' } as const) : {};

/** The host of a web address, without www: the words of a link out. A mail or phone link shows its address. */
export const host = (href: string) =>
  URL.canParse(href) && /^https?:/i.test(href)
    ? new URL(href).hostname.replace(/^www\./, '')
    : href.replace(/^(mailto|tel):/i, '');

/** A description runs to a paragraph; a classified ad prints its first sentence, whole. */
export const firstSentence = (text: string) => text.match(/^.*?[.!?。！？](?=\s|$)/su)?.[0] ?? text;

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
