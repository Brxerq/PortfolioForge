import type { VariantProps } from '@portfolioforge/engine';
import { Panel, PanelContent, PanelHeading } from '@portfolioforge/themes/classic';
import { stripProps } from '../entries';
import type { HighlightsContent } from '../schema';
import { Strip } from '../view';

export default function Classic({ content, ctx }: VariantProps<HighlightsContent>) {
  const title = ctx.title ?? 'Highlights';
  return (
    <Panel>
      <PanelHeading id={ctx.headingId.replace(/-title$/, '')} title={title} sup={content.items.length} />
      <PanelContent>
        <Strip {...stripProps(content, ctx, title)} />
      </PanelContent>
    </Panel>
  );
}
