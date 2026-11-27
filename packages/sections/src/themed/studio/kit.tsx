import type { ComponentProps, ReactNode } from 'react';
import type { SectionContext } from '@portfolioforge/engine';
import { themeOptionValues, type SectionKind, type ThemeOptions } from '@portfolioforge/schema';
import { isHttps } from '@portfolioforge/schema/marks';
import { joinedByNext, joinsPrevious, STUDIO_JOINS } from '@portfolioforge/themes/joins';
import type { Words } from '@portfolioforge/themes/words/studio';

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

/** Kinds without a heading of their own: the section numbers skip them, as the shell's nav does. */
const UNTITLED: SectionKind[] = ['hero', 'socials', 'about', 'activity'];

/** The section's place among the page's titled sections, from 1; 0 when it is not on the page (a section page). */
export function sectionNumber(ctx: Pick<SectionContext, 'headingId' | 'sections'>) {
  const id = ctx.headingId.replace(/-title$/, '');
  return (
    ctx.sections
      .filter((s, i, all) => !UNTITLED.includes(s.kind) && !joinsPrevious(STUDIO_JOINS, all, i))
      .findIndex((s) => s.id === id) + 1
  );
}

const placeOf = (ctx: Pick<SectionContext, 'headingId' | 'sections'>) =>
  ctx.sections.findIndex((s) => s.id === ctx.headingId.replace(/-title$/, ''));

/** True when this section is drawn as part of the one before it (joins.ts): no heading, number or link of its own. */
export const isJoined = (ctx: Pick<SectionContext, 'headingId' | 'sections'>) =>
  joinsPrevious(STUDIO_JOINS, ctx.sections, placeOf(ctx));

/** True when the next section is drawn as part of this one: its shelf then takes the kind's own name. */
export const hasJoined = (ctx: Pick<SectionContext, 'headingId' | 'sections'>) =>
  joinedByNext(STUDIO_JOINS, ctx.sections, placeOf(ctx));

/**
 * The section heading: a small numbered tile in the next ink (1 to 5 in turn), the person's title set huge and
 * linked to the section, and an optional count on a pill at the line's end. The number and the count are decoration
 * (the list says the same), so neither is read out.
 */
export function HeadTile({
  ctx,
  count,
  children
}: {
  ctx: { headingId: string; title: string; number?: number };
  count?: ReactNode;
  children?: ReactNode;
}) {
  const id = ctx.headingId.replace(/-title$/, '');
  const n = ctx.number ?? 0;
  return (
    <div className="st-head" data-st-rise="">
      {n ? (
        <span className="st-num" data-tile={String(((n - 1) % 5) + 1)} aria-hidden="true">
          {String(n).padStart(2, '0')}
        </span>
      ) : null}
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

/** A count pill's unit words for one and for more, and the page's language: plain props for a client part too. */
export type Units = { one: string; other: string; language: string };

export function unitsOf(ctx: SectionContext, unit: 'Role' | 'Site' | 'Client'): Units {
  const words = ctx.words as Words;
  return { one: words[`count${unit}` as const], other: words[`count${unit}s` as const], language: ctx.language };
}

/** The pill's count with its unit ("7 roles"), in the page's language; none for 0. */
export function countOf(n: number, units: Units) {
  if (!n) return undefined;
  const word = new Intl.PluralRules(units.language).select(n) === 'one' ? units.one : units.other;
  return word.replace('{count}', new Intl.NumberFormat(units.language).format(n));
}

/** The heading props of a section: its id, its title and its number. */
export const headOf = (ctx: SectionContext, kind: SectionKind) => ({
  headingId: ctx.headingId,
  title: titleOf(ctx, kind),
  number: sectionNumber(ctx)
});

/** The four corner marks of a print sheet: decoration only. */
export function Crop() {
  return (
    <>
      {(['ss', 'se', 'es', 'ee'] as const).map((corner) => (
        <i key={corner} className="st-crop" data-corner={corner} aria-hidden="true" />
      ))}
    </>
  );
}

/** A repository or demo description runs to a paragraph; a row shows its first sentence, whole. */
export const firstSentence = (text: string) => text.match(/^.*?[.!?。！？](?=\s|$)/su)?.[0] ?? text;

/** The host of a web address, without www: the words at a site tile's foot. */
export const host = (href: string) => (URL.canParse(href) ? new URL(href).hostname.replace(/^www\./, '') : '');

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
    [...word].reduce(
      // A Chinese, Japanese or Korean sign is a full em wide, nearly twice a Latin letter.
      (n, ch) =>
        n +
        (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(ch)
          ? 1.8
          : /[MWmw]/.test(ch)
            ? 1.6
            : /[Iijl]/.test(ch)
              ? 0.5
              : 1),
      0
    )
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

/** The host most of these links share ("github.com"), for a shelf's head; none when no two agree, or one link alone. */
/** The platform's own name for a host the shelves often name, else the host itself. */
const PLATFORMS: Record<string, string> = {
  'github.com': 'GitHub',
  'gitlab.com': 'GitLab',
  'codeberg.org': 'Codeberg',
  'bitbucket.org': 'Bitbucket',
  'huggingface.co': 'Hugging Face'
};
export const platformOf = (where: string | undefined) => (where ? (PLATFORMS[where] ?? where) : undefined);

export function shelfHost(hrefs: string[]) {
  const counts = new Map<string, number>();
  for (const h of hrefs.map(host).filter(Boolean)) counts.set(h, (counts.get(h) ?? 0) + 1);
  const [best] = [...counts].sort((a, b) => b[1] - a[1]);
  return best && (best[1] > 1 || hrefs.length === 1) ? best[0] : undefined;
}
