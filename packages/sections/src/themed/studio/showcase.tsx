import type { VariantProps } from '@portfolioforge/engine';
import type { Words } from '@portfolioforge/themes/words/studio';
import type { ShowcaseContent } from '../../showcase/schema';
import { ShowcaseTiles } from './showcase-view';
import { Board, tones } from './tier2-board';

/** Mid-size colour tiles: the kind as a corner sticker, the name large, the tags as stickers. */
export default function StudioShowcase({ content, ctx, tokens }: VariantProps<ShowcaseContent>) {
  const words = ctx.words as Words;
  const tone = tones(tokens);
  return (
    <Board ctx={ctx} kind="showcase" count={content.items.length}>
      <ShowcaseTiles
        {...content}
        tones={content.items.map((_, i) => tone(i))}
        kinds={{ model: words.showcaseModel, app: words.showcaseApp }}
        more={{ showMore: ctx.strings.shell.showMore, showLess: ctx.strings.shell.showLess }}
        newTab={ctx.strings.section.newTab}
      />
    </Board>
  );
}
