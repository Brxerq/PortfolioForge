import { Picture, type VariantProps } from '@portfolioforge/engine';
import { plain } from '@portfolioforge/schema/marks';
import { fill } from '../../fill';
import type { ExperienceContent } from '../schema';
import { ExperienceView } from '../view';
import { folds } from '../../folds';

export default function Classic({ content, ctx }: VariantProps<ExperienceContent>) {
  return (
    <ExperienceView
      id={ctx.headingId.replace(/-title$/, '')}
      title={ctx.title ?? 'Experience'}
      t={ctx.strings.section}
      fold={folds(ctx, content)}
      entries={content.items.map((item, index) => ({
        item,
        index,
        logo: item.logo ? (
          <Picture
            image={item.logo}
            assets={ctx.assets}
            basePath={ctx.basePath}
            fallbackAlt={fill(ctx.strings.section.logo, { company: plain(item.company) })}
            className="!size-full object-cover"
          />
        ) : null
      }))}
    />
  );
}
