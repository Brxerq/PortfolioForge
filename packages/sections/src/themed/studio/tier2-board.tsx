// Studio's Tier 2 seam on the field kit (./kit.tsx, drawn by studio.css): the section's field with its heading.
import type { ReactNode } from 'react';
import type { SectionContext } from '@portfolioforge/engine';
import type { SectionKind } from '@portfolioforge/schema';
import { Tag } from '@portfolioforge/themes/classic';
import { HeadTile, Board as KitBoard, titleOf } from './kit';

export { away, titleOf } from './kit';

/** The section's field: its heading, then the kind's content. */
export function Board({
  ctx,
  kind,
  className,
  children
}: {
  ctx: SectionContext;
  kind: SectionKind;
  className?: string;
  children: ReactNode;
}) {
  return (
    <KitBoard className={className}>
      <HeadTile ctx={{ headingId: ctx.headingId, title: titleOf(ctx, kind) }} />
      {children}
    </KitBoard>
  );
}

/** A tag: the kit's own, so every `look.style.tag` option reaches it. */
export const Sticker = Tag;
