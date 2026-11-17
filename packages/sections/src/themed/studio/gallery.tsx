import { Picture, type VariantProps } from '@portfolioforge/engine';
import { plain } from '@portfolioforge/schema/marks';
import type { Words } from '@portfolioforge/themes/words/studio';
import { fill } from '../../fill';
import type { GalleryContent } from '../../gallery/schema';
import { GalleryTiles, type Shape } from './gallery-view';
import { Board, titleOf } from './tier2-board';

/** A picture's width over its height: an upload's own size; built-in covers are wide, other built-ins square. */
function aspect(asset: string, assets: VariantProps<GalleryContent>['ctx']['assets']) {
  if (asset.startsWith('builtin:')) return asset.startsWith('builtin:cover-') ? 1.6 : 1;
  const meta = assets[asset];
  return meta?.width && meta.height ? meta.width / meta.height : 1;
}

/**
 * The pictures. `grid`: squares, three to a row. `masonry`: each picture's place follows its shape (wide pictures take
 * two columns, tall ones two rows). `carousel`: one picture across the field with two buttons. The caption under it.
 */
export default function StudioGallery({ content, ctx }: VariantProps<GalleryContent>) {
  const picture = { assets: ctx.assets, basePath: ctx.basePath };
  const title = titleOf(ctx, 'gallery');
  return (
    <Board ctx={ctx} kind="gallery">
      <GalleryTiles
        title={title}
        layout={content.layout}
        t={ctx.strings.section}
        labelled={(ctx.words as Words).labelled}
        shell={{ previousPicture: ctx.strings.shell.previousPicture, nextPicture: ctx.strings.shell.nextPicture }}
        entries={content.items.map((item, index) => {
          const a = aspect(item.image.asset, ctx.assets);
          const shape: Shape = a > 1.3 ? 'w' : a < 0.8 ? 't' : 'm';
          return {
            caption: item.caption,
            shape,
            // The button around it has the name.
            thumb: <Picture image={item.image} {...picture} fallbackAlt="" className="sb-thumb" />,
            full: (
              <Picture
                image={item.image}
                {...picture}
                fallbackAlt={
                  item.caption === undefined ? fill(ctx.strings.section.picture, { n: index + 1 }) : plain(item.caption)
                }
                className="mx-auto block h-auto max-h-[70vh] w-auto max-w-full rounded-md object-contain"
                eager
              />
            )
          };
        })}
      />
    </Board>
  );
}
