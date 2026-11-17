import type { VariantProps } from '@portfolioforge/engine';
import { stripProps } from '../../highlights/entries';
import type { HighlightsContent } from '../../highlights/schema';
import { Strip } from '../../highlights/view';
import { Scene, SceneTitle, titleOf } from './tier2-scene';

/** The pictures as one lit strip that flows under the title. */
export default function ForgeHighlights({ content, ctx }: VariantProps<HighlightsContent>) {
  const title = titleOf(ctx, 'highlights');
  return (
    <Scene layout="highlights">
      <SceneTitle id={ctx.headingId} title={title} />
      <Strip {...stripProps(content, ctx, title)} />
    </Scene>
  );
}
