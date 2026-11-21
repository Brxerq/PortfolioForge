import { Picture, type VariantProps } from '@portfolioforge/engine';
import { plain } from '@portfolioforge/schema/marks';
import type { Words } from '@portfolioforge/themes/words/studio';
import { fill } from '../../fill';
import type { ExperienceContent } from '../../experience/schema';
import { Jobs } from './experience-list';
import { inkCount, period, titleOf } from './kit';

/** The jobs as tickets (experience-list.tsx); the logos and dates are made here, on the server. */
export default function StudioExperience({ content, ctx, tokens }: VariantProps<ExperienceContent>) {
  const words = ctx.words as Words;
  const years = content.items.flatMap((i) => i.positions.map((p) => Number(p.start.slice(-4))));
  return (
    <Jobs
      ctx={{ headingId: ctx.headingId, title: titleOf(ctx, 'experience') }}
      t={ctx.strings.section}
      now={words.now}
      since={years.length ? fill(words.since, { year: Math.min(...years) }) : undefined}
      inks={inkCount(tokens.themeOptions)}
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
