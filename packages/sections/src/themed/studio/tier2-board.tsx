// Studio's Tier 2 board: the section is one grid of tiles, and its heading is itself a tile in that grid. Server
// safe (no hooks), so a layout's client view can take these as plain markup.
import type { ComponentProps, ReactNode } from 'react';
import type { SectionContext } from '@portfolioforge/engine';
import { themeOptionValues, type Look, type SectionKind } from '@portfolioforge/schema';
import { cn, PanelTitle, Tag } from '@portfolioforge/themes/classic';

const TILES: Record<string, number> = { three: 3, four: 4, five: 5, six: 6 };

/**
 * The tile colour (1 to n) of item `i`, cycling through `themeOptions.studio.tiles` of the palette's six colours.
 * The heading tile is colour 1, so the items start at 2.
 */
export function tones(look: Look) {
  const n = TILES[String(themeOptionValues(look.themeOptions, 'studio').tiles)] ?? 4;
  return (i: number) => ((i + 1) % n) + 1;
}

/** The section's heading: the person's title, else the kind's name in the page's language. */
export const titleOf = (ctx: SectionContext, kind: SectionKind) => ctx.title ?? ctx.strings.sections[kind] ?? kind;

/** A tile size: S 3x1, M 3x2, W 6x2, T 3x3, L 6x3, F the full row (columns of the 12-column board). */
export type Size = 's' | 'm' | 'w' | 't' | 'l' | 'f';

/** The section block (`data-slot="panel"`): the heading tile, then the kind's tiles as direct grid children. */
export function Board({
  ctx,
  kind,
  count,
  className,
  children
}: {
  ctx: SectionContext;
  kind: SectionKind;
  count?: number;
  className?: string;
  children: ReactNode;
}) {
  const id = ctx.headingId.replace(/-title$/, '');
  return (
    <div data-slot="panel" className={cn('sb-board', className)}>
      <div className="sb-tile sb-head" data-tone="1">
        <PanelTitle id={ctx.headingId}>
          <a href={`#${id}`}>{titleOf(ctx, kind)}</a>
          {count != null ? <span className="sb-count"> {count}</span> : null}
        </PanelTitle>
      </div>
      {children}
    </div>
  );
}

/** A die-cut sticker: the kit's tag, so every `look.style.tag` option reaches it. */
export const Sticker = ({ className, ...props }: ComponentProps<'span'>) => (
  <Tag className={cn('sb-sticker', className)} {...props} />
);

/** The `target` and `rel` of a link that leaves the page. */
export const away = (href: string) =>
  href.startsWith('https://') ? { target: '_blank', rel: 'noopener noreferrer' } : {};
