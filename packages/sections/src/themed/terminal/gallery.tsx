import { Picture, type VariantProps } from '@portfolioforge/engine';
import type { GalleryContent } from '../../gallery/schema';
import { fill } from '../../fill';
import { GalleryListing } from './gallery-view';
import { Output } from './tier2-kit';

export default function TerminalGallery({ content, ctx }: VariantProps<GalleryContent>) {
  const picture = { assets: ctx.assets, basePath: ctx.basePath };
  const title = ctx.title ?? ctx.strings.sections.gallery ?? 'Gallery';
  return (
    <Output ctx={ctx} kind="gallery" command="ls pictures/">
      <GalleryListing
        title={title}
        layout={content.layout}
        t={ctx.strings.section}
        previous={ctx.strings.shell.previousPicture}
        next={ctx.strings.shell.nextPicture}
        entries={content.items.map((item, index) => ({
          caption: item.caption,
          // The button around it has the name.
          thumb: <Picture image={item.image} {...picture} fallbackAlt="" className="term2-dither" />,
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
    </Output>
  );
}
