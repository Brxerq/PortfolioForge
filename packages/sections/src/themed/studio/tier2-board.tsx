// Studio's Tier 2 seam on the board kit (./kit.tsx, drawn by studio.css): the section's board with its heading tile.
import type { ReactNode } from 'react';
import type { SectionContext } from '@portfolioforge/engine';
import type { SectionKind } from '@portfolioforge/schema';
import { Tag } from '@portfolioforge/themes/classic';
import { HeadTile, Board as KitBoard } from './kit';

export { tones } from './kit';

/** The section's heading: the person's title, else the kind's name in the page's language. */
export const titleOf = (ctx: SectionContext, kind: SectionKind) => ctx.title ?? ctx.strings.sections[kind] ?? kind;

/** The section's board: its heading tile (with the item count when given), then the kind's tiles. */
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
  return (
    <KitBoard className={className}>
      <HeadTile ctx={{ headingId: ctx.headingId, title: titleOf(ctx, kind) }}>
        {count != null ? <span className="sb-count">{count}</span> : null}
      </HeadTile>
      {children}
    </KitBoard>
  );
}

/** A sticker: the kit's tag, which studio.css cuts out (every `look.style.tag` option reaches it). */
export const Sticker = Tag;

/** The `target` and `rel` of a link that leaves the page. */
export const away = (href: string) =>
  href.startsWith('https://') ? { target: '_blank', rel: 'noopener noreferrer' } : {};
