import { Picture, type VariantProps } from '@portfolioforge/engine';
import { fill } from '../../fill';
import type { ExperienceContent } from '../../experience/schema';
import { PaperHeading, PaperPanel } from './kit';
import { CvTable } from './experience-table';

/** The CV table: dates on the start side, the company in small caps and each position under it. */
export default function Cv({ content, ctx }: VariantProps<ExperienceContent>) {
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} title="Experience" />
      <CvTable
        id={ctx.headingId.replace(/-title$/, '')}
        t={ctx.strings.section}
        entries={content.items.map((item, index) => ({
          item,
          index,
          logo: item.logo ? (
            <Picture
              image={item.logo}
              assets={ctx.assets}
              basePath={ctx.basePath}
              fallbackAlt={fill(ctx.strings.section.logo, { company: item.company })}
            />
          ) : null
        }))}
      />
    </PaperPanel>
  );
}
