import type { VariantProps } from '@portfolioforge/engine';
import type { ExperienceContent } from '../../experience/schema';
import { PaperHeading, PaperPanel } from './kit';
import { CvTable } from './experience-table';

/** The CV: the newest job as the lead story, the others as ruled rows, side work under its own head. Logos are left out. */
export default function Cv({ content, ctx }: VariantProps<ExperienceContent>) {
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="experience" />
      <CvTable
        id={ctx.headingId.replace(/-title$/, '')}
        t={ctx.strings.section}
        language={ctx.language}
        entries={content.items.map((item, index) => ({ item, index }))}
      />
    </PaperPanel>
  );
}
