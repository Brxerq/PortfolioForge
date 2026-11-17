import { Picture, type VariantProps } from '@portfolioforge/engine';
import { plain } from '@portfolioforge/schema/marks';
import { fill } from '../../fill';
import type { GalleryContent } from '../../gallery/schema';
import { PaperHeading, PaperPanel, paperWords } from './kit';
import { kindName } from './tier2-kit';
import { GalleryPlates } from './gallery-plates';

/** Photo plates with numbered captions: a plate page (grid), column-flowing plates (masonry), or one plate at a time. */
export default function PaperGallery({ content, ctx }: VariantProps<GalleryContent>) {
  const picture = { assets: ctx.assets, basePath: ctx.basePath };
  const w = paperWords(ctx);
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="gallery" opener="running" />
      <GalleryPlates
        title={ctx.title ?? kindName(ctx, 'gallery')}
        layout={content.layout}
        t={ctx.strings.section}
        plate={w.galleryPlate}
        previous={w.galleryPrevious}
        next={w.galleryNext}
        entries={content.items.map((item, index) => ({
          caption: item.caption,
          // The button around it has the name.
          thumb: <Picture image={item.image} {...picture} fallbackAlt="" />,
          full: (
            <Picture
              image={item.image}
              {...picture}
              fallbackAlt={
                item.caption === undefined ? fill(ctx.strings.section.picture, { n: index + 1 }) : plain(item.caption)
              }
              className="mx-auto block h-auto max-h-[70vh] w-auto max-w-full object-contain"
              eager
            />
          )
        }))}
      />
    </PaperPanel>
  );
}
