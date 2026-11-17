import type { VariantProps } from '@portfolioforge/engine';
import { Panel, PanelContent, PanelHeading } from '@portfolioforge/themes/classic';
import { marks } from '../../hero/rich';
import { CountUp } from '../count-up';
import type { StatsContent } from '../schema';

export default function Classic({ content, ctx }: VariantProps<StatsContent>) {
  return (
    <Panel>
      <PanelHeading id={ctx.headingId.replace(/-title$/, '')} title={ctx.title ?? 'In numbers'} />
      <PanelContent>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4">
          {content.items.map((stat, index) => (
            // The label comes first for a screen reader and sits under the number on screen.
            <div key={index} data-pf-item={index} className="flex flex-col-reverse gap-1">
              <dt className="text-sm text-pretty text-muted-foreground">{marks(stat.label)}</dt>
              <dd className="text-3xl leading-none font-semibold tracking-tight tabular-nums">
                <CountUp value={stat.number} suffix={stat.suffix} />
              </dd>
            </div>
          ))}
        </dl>
      </PanelContent>
    </Panel>
  );
}
