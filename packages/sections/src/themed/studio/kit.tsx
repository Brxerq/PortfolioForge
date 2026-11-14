import type { ComponentProps, ReactNode } from 'react';
import type { SectionContext } from '@portfolioforge/engine';
import { themeOptionValues, type Look } from '@portfolioforge/schema';

/**
 * Studio's board kit (studio.css draws it). A band is `Board` (the section's panel: its tiles pop in one by one);
 * a tile is any element with `data-tile` (s 3x1, m 3x2, w 6x2, t 3x3, l 6x3, f full, h a heading strip, card a deck
 * card) and, for a solid colour, `data-tone` 1 to 6.
 */
export type Size = 's' | 'm' | 'w' | 't' | 'l' | 'f' | 'h' | 'card';

const COUNT = { three: 3, four: 4, five: 5, six: 6 } as const;

/** The tile colour of the n-th coloured tile: the palette's first 3 to 6 (themeOptions.studio.tiles), in turn. */
export function tones(tokens: Look) {
  const count = COUNT[themeOptionValues(tokens.themeOptions, 'studio').tiles as keyof typeof COUNT] ?? 4;
  return (n: number) => (n % count) + 1;
}

export function Board({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="panel" className={className ? `st-board ${className}` : 'st-board'} {...props} />;
}

/** The section heading as a tile of its own: the person's title, linked to the section. */
export function HeadTile({
  ctx,
  fallback,
  children
}: {
  ctx: Pick<SectionContext, 'headingId' | 'title'>;
  fallback: string;
  children?: ReactNode;
}) {
  const id = ctx.headingId.replace(/-title$/, '');
  return (
    <h2 id={ctx.headingId} data-tile="h" data-st-head="" data-slot="panel-title">
      <a href={`#${id}`}>{ctx.title ?? fallback}</a>
      {children}
    </h2>
  );
}

/** A small stable number from a text, for a sticker's tilt: the same name always leans the same way. */
export function hash(text: string) {
  let h = 0;
  for (const c of text) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Math.abs(h);
}

/** Two digits of a year in a date text (`'18`), or the text as it is when it has no four-digit year. */
export const shortYear = (text: string) => {
  const year = /\d{4}/.exec(text)?.[0];
  return year ? `'${year.slice(2)}` : text;
};
