import type { VariantProps } from '@portfolioforge/engine';
import type { Words } from '@portfolioforge/themes/words/forge';
import type { ShowcaseContent } from '../../showcase/schema';
import { ShowcaseWall } from './showcase-wall';
import { titleOf } from './tier2-scene';

/** A gallery wall: the items hang from thin rules in two or three columns, each under its own small cone. */
export default function ForgeShowcase({ content, ctx }: VariantProps<ShowcaseContent>) {
  const words = ctx.words as Words;
  return (
    <ShowcaseWall
      id={ctx.headingId}
      title={titleOf(ctx, 'showcase')}
      items={content.items}
      kinds={{ model: words.kindModel, app: words.kindApp }}
      newTab={ctx.strings.section.newTab}
    />
  );
}
