import type { VariantProps } from '@portfolioforge/engine';
import { makeActivity } from '../../activity/data';
import { ActivityGraph } from '../../activity/graph';
import type { ActivityContent } from '../../activity/schema';
import { Scene, titleOf } from './tier2-scene';

/** The year of activity as the shared graph, plain and full width under the about statement. */
export default function ForgeActivity({ content, ctx }: VariantProps<ActivityContent>) {
  const label = titleOf(ctx, 'activity');
  return (
    <Scene layout="activity">
      <h2 id={ctx.headingId} className="sr-only">
        {label}
      </h2>
      <div className="fg-graph">
        <ActivityGraph
          days={makeActivity(content.seed, content.end)}
          label={label}
          source={content.source}
          t={ctx.strings.section}
          language={ctx.language}
        />
      </div>
    </Scene>
  );
}
