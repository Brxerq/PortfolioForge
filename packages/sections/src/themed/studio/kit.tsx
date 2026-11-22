import type { ComponentProps, ReactNode } from 'react';
import type { SectionContext } from '@portfolioforge/engine';
import { themeOptionValues, type SectionKind, type ThemeOptions } from '@portfolioforge/schema';
import { isHttps } from '@portfolioforge/schema/marks';

/**
 * Studio's kit (studio.css draws it). `Board` is the section's panel on the paper, its heading set large over a rule;
 * the content is a wall of tiles, each one ink of the palette (`data-tile`, see `tile`).
 */
export function Board({ className, children, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="panel" className={className ? `st-board ${className}` : 'st-board'} {...props}>
      {children}
      {/* Registration marks inside the field's corners: Classic's grid nodes, so look.style.nodes draws them. */}
      <span className="rail-nodes" aria-hidden />
    </div>
  );
}

/** The section's heading: the person's own, else the kind's name in the site's language. */
export const titleOf = (ctx: SectionContext, kind: SectionKind) => ctx.title ?? ctx.strings.sections[kind] ?? kind;

/**
 * The section heading, set large over a rule: the person's title, linked to the section, and an optional count on a
 * pill at the line's end (a summary of the list under it, so not read out twice).
 */
export function HeadTile({
  ctx,
  count,
  children
}: {
  ctx: { headingId: string; title: string };
  count?: ReactNode;
  children?: ReactNode;
}) {
  const id = ctx.headingId.replace(/-title$/, '');
  return (
    <div className="st-head">
      <h2 id={ctx.headingId} data-st-head="" data-slot="panel-title">
        <a href={`#${id}`}>{ctx.title}</a>
        {children}
      </h2>
      {count ? (
        <span className="st-count" aria-hidden="true">
          {count}
        </span>
      ) : null}
    </div>
  );
}

const INKS = { three: 3, four: 4, five: 5, six: 6 } as const;

/** How many of the palette's six inks the tiles take in turn (themeOptions.studio.tiles). */
export const inkCount = (themeOptions: ThemeOptions | undefined) =>
  INKS[themeOptionValues(themeOptions, 'studio').tiles as keyof typeof INKS] ?? 4;

/** The ink of the tile at place `i` of a list (`data-tile`, 1 to `n`): the palette's order, never two alike side by side. */
export const tile = (i: number, n: number) => String((i % n) + 1);

/** The `target` and `rel` of a link that leaves the page. */
export const away = (href: string) => (isHttps(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {});

/** A word's width in letters: M and W are wide, I, i, j and l narrow; never under its letter count. */
const fit = (word: string) =>
  Math.max(
    [...word].length,
    [...word].reduce((n, ch) => n + (/[MWmw]/.test(ch) ? 1.6 : /[Iijl]/.test(ch) ? 0.5 : 1), 0)
  );

/** The longest word of a name past 12 letters (set one word a line), else the whole name: the type is fitted to it. */
export const fitChars = (name: string) => {
  const t = name.trim();
  return [...t].length > 12 && /\s/.test(t) ? Math.max(...t.split(/\s+/).map(fit)) : fit(t);
};

/** True when the text's first letter is of a right-to-left script: what `dir="auto"` reads, for CSS that cannot (`:dir()` is not kept by the build). */
export const startsRtl = (text: string) =>
  /^[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}]/u.test(
    text.match(/\p{L}/u)?.[0] ?? ''
  );

/**
 * A date of the content (`03.2024` or `2024`) in the page language, through `Intl`; any other text as it is.
 */
export function period(text: string, language: string) {
  const m = /^(?:(\d{2})\.)?(\d{4})$/.exec(text.trim());
  if (!m) return text;
  const date = new Date(Date.UTC(Number(m[2]), m[1] ? Number(m[1]) - 1 : 0, 1));
  const parts: Intl.DateTimeFormatOptions = m[1] ? { month: 'short', year: 'numeric' } : { year: 'numeric' };
  try {
    return new Intl.DateTimeFormat(language, { ...parts, timeZone: 'UTC' }).format(date);
  } catch {
    return text; // An unknown language tag.
  }
}
