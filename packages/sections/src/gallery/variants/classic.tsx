import { Picture, type VariantProps } from '@portfolioforge/engine';
import { plain } from '@portfolioforge/schema/marks';
import { fill } from '../../fill';
import type { GalleryContent } from '../schema';
import { GalleryView } from '../view';

/** The picture in the list. Picture draws an upload as a plain <img>, so an animated GIF plays. */
const THUMB: Record<GalleryContent['layout'], string> = {
  grid: 'aspect-square w-full object-cover',
  masonry: 'h-auto w-full',
  carousel: 'h-48 w-auto max-w-none object-cover'
};

export default function Classic({ content, ctx }: VariantProps<GalleryContent>) {
  const picture = { assets: ctx.assets, basePath: ctx.basePath };
  return (
    <GalleryView
      id={ctx.headingId.replace(/-title$/, '')}
      title={ctx.title ?? 'Gallery'}
      layout={content.layout}
      t={ctx.strings.section}
      entries={content.items.map((item, index) => ({
        caption: item.caption,
        // The button around it has the name.
        thumb: <Picture image={item.image} {...picture} fallbackAlt="" className={THUMB[content.layout]} />,
        full: (
          <Picture
            image={item.image}
            {...picture}
            fallbackAlt={
              item.caption !== undefined ? plain(item.caption) : fill(ctx.strings.section.picture, { n: index + 1 })
            }
            className="mx-auto block h-auto max-h-[70vh] w-auto max-w-full rounded-md object-contain"
            eager
          />
        )
      }))}
    />
  );
}
