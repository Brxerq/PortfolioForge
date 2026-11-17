import { Picture, type SectionContext } from '@portfolioforge/engine';
import { plain } from '@portfolioforge/schema/marks';
import { fill } from '../fill';
import type { HighlightsContent } from './schema';
import type { StripProps } from './view';

/** What the strip needs from the content and the page: each picture drawn small and large, and the fixed words. */
export function stripProps(content: HighlightsContent, ctx: SectionContext, title: string): StripProps {
  const picture = { assets: ctx.assets, basePath: ctx.basePath };
  return {
    title,
    t: ctx.strings.section,
    pause: ctx.strings.game.pause,
    resume: ctx.strings.game.resume,
    entries: content.items.map((item, index) => ({
      caption: item.caption,
      link: item.link,
      // The button around it has the name. The same height for all, so the strip is one even band; a picture wider
      // than its item (a wide one on a phone) is cut at its sides.
      thumb: <Picture image={item.image} {...picture} fallbackAlt="" className="h-48 w-auto max-w-full object-cover" />,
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
    }))
  };
}
