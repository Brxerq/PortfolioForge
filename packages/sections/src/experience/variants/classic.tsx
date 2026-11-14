import { Picture, type VariantProps } from '@portfolioforge/engine';
import type { ExperienceContent } from '../schema';
import { ExperienceView } from '../view';

export default function Classic({ content, ctx }: VariantProps<ExperienceContent>) {
  return (
    <ExperienceView
      id={ctx.headingId.replace(/-title$/, '')}
      title={ctx.title ?? 'Experience'}
      entries={content.items.map((item, index) => ({
        item,
        index,
        logo: item.logo ? (
          <Picture
            image={item.logo}
            assets={ctx.assets}
            basePath={ctx.basePath}
            fallbackAlt={`${item.company} logo`}
            className="!size-full object-cover"
          />
        ) : null
      }))}
    />
  );
}
