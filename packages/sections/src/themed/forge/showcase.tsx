import type { VariantProps } from '@portfolioforge/engine';
import type { Words } from '@portfolioforge/themes/words/forge';
import type { ShowcaseContent } from '../../showcase/schema';
import { ShowcaseRows } from './showcase-rows';
import { titleOf } from './tier2-scene';
import { folds } from '../../folds';

/** Each demo a row: its kind and details at the start, the name, what it does and its tags beside them. */
export default function ForgeShowcase({ content, ctx }: VariantProps<ShowcaseContent>) {
  const words = ctx.words as Words;
  return (
    <ShowcaseRows
      id={ctx.headingId}
      title={titleOf(ctx, 'showcase')}
      items={content.items}
      kinds={{ model: words.kindModel, app: words.kindApp }}
      newTab={ctx.strings.section.newTab}
      fold={folds(ctx, content)}
    />
  );
}
