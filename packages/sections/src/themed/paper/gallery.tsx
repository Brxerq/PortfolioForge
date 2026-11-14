import { Picture, type VariantProps } from '@portfolioforge/engine';
import { fill } from '../../fill';
import type { GalleryContent } from '../../gallery/schema';
import { PaperHeading, titleOf, words } from './tier2-kit';
import { GalleryPlates } from './gallery-plates';

/** Photo plates with numbered captions: a plate page (grid), column-flowing plates (masonry), or one plate at a time. */
export default function PaperGallery({ content, ctx }: VariantProps<GalleryContent>) {
  const picture = { assets: ctx.assets, basePath: ctx.basePath };
  const w = words(ctx);
  return (
    <div data-slot="panel" className="p2">
      <PaperHeading ctx={ctx} kind="gallery" />
      <GalleryPlates
        title={titleOf(ctx, 'gallery')}
        layout={content.layout}
        t={ctx.strings.section}
        plate={w.galleryPlate}
        previous={w.galleryPrevious}
        next={w.galleryNext}
        entries={content.items.map((item, index) => ({
          caption: item.caption,
          // The button around it has the name.
          thumb: <Picture image={item.image} {...picture} fallbackAlt="" className="p2-plate-img" />,
          full: (
            <Picture
              image={item.image}
              {...picture}
              fallbackAlt={item.caption ?? fill(ctx.strings.section.picture, { n: index + 1 })}
              className="mx-auto block h-auto max-h-[70vh] w-auto max-w-full object-contain"
              eager
            />
          )
        }))}
      />
    </div>
  );
}
