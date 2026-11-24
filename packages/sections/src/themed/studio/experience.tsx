import type { VariantProps } from '@portfolioforge/engine';
import type { ExperienceContent } from '../../experience/schema';
import { Jobs } from './experience-list';
import { headOf, period } from './kit';

/** The jobs as a ledger (experience-list.tsx); the dates are written here, on the server. */
export default function StudioExperience({ content, ctx }: VariantProps<ExperienceContent>) {
  return (
    <Jobs
      ctx={headOf(ctx, 'experience')}
      t={ctx.strings.section}
      entries={content.items.map((item, index) => ({
        item,
        index,
        // Formatted here, on the server, so the page and its hydration read the same words.
        dates: item.positions.map((p) => [period(p.start, ctx.language), p.end ? period(p.end, ctx.language) : null])
      }))}
    />
  );
}
