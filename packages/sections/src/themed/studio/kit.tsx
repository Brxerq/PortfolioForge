import type { ComponentProps, ReactNode } from 'react';
import type { SectionContext } from '@portfolioforge/engine';
import type { SectionKind } from '@portfolioforge/schema';
import { isHttps } from '@portfolioforge/schema/marks';

/**
 * Studio's field kit (studio.css draws it). `Board` is the section's panel: a whole field of flat colour, every other
 * section in the next ink of the palette (studio/theme.ts `fieldCss`), with its heading set large and the content
 * under it. Items are separated by space and scale, never by boxes or lines.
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

/** The section heading, set large: the person's title, linked to the section. */
export function HeadTile({ ctx, children }: { ctx: { headingId: string; title: string }; children?: ReactNode }) {
  const id = ctx.headingId.replace(/-title$/, '');
  return (
    <h2 id={ctx.headingId} data-st-head="" data-slot="panel-title">
      <a href={`#${id}`}>{ctx.title}</a>
      {children}
    </h2>
  );
}

/** The `target` and `rel` of a link that leaves the page. */
export const away = (href: string) => (isHttps(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {});

/** The longest word of a name past 12 letters (set one word a line), else the whole name: the type is fitted to it. */
export const fitChars = (name: string) => {
  const t = name.trim();
  const chars = [...t].length;
  return chars > 12 && /\s/.test(t) ? Math.max(...t.split(/\s+/).map((w) => [...w].length)) : chars;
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
