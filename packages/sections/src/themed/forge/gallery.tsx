import { Picture, type VariantProps } from '@portfolioforge/engine';
import { fill } from '../../fill';
import type { GalleryContent } from '../../gallery/schema';
import { GalleryStage } from './gallery-stage';
import { titleOf } from './tier2-scene';

/** `grid`: pictures hung on a wall, each under a small cone. `masonry`: columns under one wide cone. `carousel`: a focus strip. */
export default function ForgeGallery({ content, ctx }: VariantProps<GalleryContent>) {
  const picture = { assets: ctx.assets, basePath: ctx.basePath };
  return (
    <GalleryStage
      id={ctx.headingId}
      title={titleOf(ctx, 'gallery')}
      layout={content.layout}
      t={ctx.strings.section}
      move={{ back: ctx.strings.shell.previousPicture, next: ctx.strings.shell.nextPicture }}
      entries={content.items.map((item, index) => ({
        caption: item.caption,
        // The button around it has the name.
        thumb: <Picture image={item.image} {...picture} fallbackAlt="" className="fg-shot" />,
        full: (
          <Picture
            image={item.image}
            {...picture}
            fallbackAlt={item.caption ?? fill(ctx.strings.section.picture, { n: index + 1 })}
            className="mx-auto block h-auto max-h-[70vh] w-auto max-w-full rounded-md object-contain"
            eager
          />
        )
      }))}
    />
  );
}
