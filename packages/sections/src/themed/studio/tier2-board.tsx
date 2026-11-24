// Studio's Tier 2 seam on the field kit (./kit.tsx, drawn by studio.css): the section's field with its heading.
import type { ReactNode } from 'react';
import type { SectionContext } from '@portfolioforge/engine';
import type { SectionKind } from '@portfolioforge/schema';
import { Tag } from '@portfolioforge/themes/classic';
import { HeadTile, Board as KitBoard, headOf } from './kit';

export { away, titleOf } from './kit';

/** The section's field: its heading, then the kind's content. */
export function Board({
  ctx,
  kind,
  className,
  count,
  children
}: {
  ctx: SectionContext;
  kind: SectionKind;
  className?: string;
  /** A count on a pill at the heading's end. */
  count?: ReactNode;
  children: ReactNode;
}) {
  return (
    <KitBoard className={className}>
      <HeadTile ctx={headOf(ctx, kind)} count={count} />
      {children}
    </KitBoard>
  );
}

/** A tag: the kit's own, so every `look.style.tag` option reaches it. */
export const Sticker = Tag;
