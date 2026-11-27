import { Picture, type VariantProps } from '@portfolioforge/engine';
import { plain } from '@portfolioforge/schema/marks';
import { fill } from '../../fill';
import type { ExperienceContent } from '../../experience/schema';
import { ForgeRail } from './experience-view';
import { Heading } from './parts';
import type { Words } from '@portfolioforge/themes/words/forge';
import { folds } from '../../folds';

/** Each company a row: its years and pixel at the start, the company and its roles beside them. */
export default function ForgeExperience({ content, ctx }: VariantProps<ExperienceContent>) {
  return (
    <div className="forge-scene forge-experience" data-slot="panel">
      <Heading ctx={ctx} />
      <ForgeRail
        id={ctx.headingId.replace(/-title$/, '')}
        t={ctx.strings.section}
        words={ctx.words as Words}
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
              className="size-full rounded-[inherit] object-cover"
            />
          ) : null
        }))}
      />
    </div>
  );
}
