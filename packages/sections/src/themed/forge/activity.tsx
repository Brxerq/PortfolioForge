import type { VariantProps } from '@portfolioforge/engine';
import { makeActivity } from '../../activity/data';
import { ActivityGraph } from '../../activity/graph';
import type { ActivityContent } from '../../activity/schema';
import { ActivityMirror } from './activity-mirror';
import { Scene, titleOf } from './tier2-scene';

/** The heat grid as tiny lit cells standing on the stage floor, with a faint reflection under it. */
export default function ForgeActivity({ content, ctx }: VariantProps<ActivityContent>) {
  const label = titleOf(ctx, 'activity');
  const days = makeActivity(content.seed, content.end);
  return (
    <Scene layout="activity">
      <h2 id={ctx.headingId} className="sr-only">
        {label}
      </h2>
      <div className="fg-floor">
        <ActivityGraph
          days={days}
          label={label}
          source={content.source}
          t={ctx.strings.section}
          language={ctx.language}
        />
        <ActivityMirror days={days} />
      </div>
    </Scene>
  );
}
