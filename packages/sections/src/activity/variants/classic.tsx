import type { VariantProps } from '@portfolioforge/engine';
import { Panel } from '@portfolioforge/themes/classic';
import { activityDays } from '../data';
import { ActivityGraph } from '../graph';
import type { ActivityContent } from '../schema';

export default function Classic({ content, ctx }: VariantProps<ActivityContent>) {
  const label = ctx.title ?? 'Activity';
  return (
    <Panel className="screen-line-top-border">
      <h2 id={ctx.headingId} className="sr-only">
        {label}
      </h2>
      <ActivityGraph
        days={activityDays(content)}
        label={label}
        source={content.source}
        t={ctx.strings.section}
        language={ctx.language}
      />
    </Panel>
  );
}
