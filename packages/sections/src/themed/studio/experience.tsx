import { Picture, type VariantProps } from '@portfolioforge/engine';
import { plain } from '@portfolioforge/schema/marks';
import type { Words } from '@portfolioforge/themes/words/studio';
import { fill } from '../../fill';
import type { ExperienceContent } from '../../experience/schema';
import { Jobs } from './experience-list';
import { period, titleOf } from './kit';

/** The jobs as rows (experience-list.tsx); the logos and dates are made here, on the server. */
export default function StudioExperience({ content, ctx }: VariantProps<ExperienceContent>) {
  return (
    <Jobs
      ctx={{ headingId: ctx.headingId, title: titleOf(ctx, 'experience') }}
      t={ctx.strings.section}
      now={(ctx.words as Words).now}
      entries={content.items.map((item, index) => ({
        item,
        index,
        // Formatted here, on the server, so the page and its hydration read the same words.
        dates: item.positions.map((p) => [period(p.start, ctx.language), p.end ? period(p.end, ctx.language) : null]),
        logo: item.logo ? (
          <Picture
            image={item.logo}
            assets={ctx.assets}
            basePath={ctx.basePath}
            fallbackAlt={fill(ctx.strings.section.logo, { company: plain(item.company) })}
            className="size-full object-cover"
          />
        ) : null
      }))}
    />
  );
}
