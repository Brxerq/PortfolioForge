import type { VariantProps } from '@portfolioforge/engine';
import type { ExperienceContent } from '../../experience/schema';
import { PaperHeading, PaperPanel } from './kit';
import { CvTable } from './experience-table';

/** The CV as a book's chapter list, under a running head so the margin holds the years. Logos are left out. */
export default function Cv({ content, ctx }: VariantProps<ExperienceContent>) {
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="experience" opener="running" />
      <CvTable
        id={ctx.headingId.replace(/-title$/, '')}
        t={ctx.strings.section}
        entries={content.items.map((item, index) => ({ item, index }))}
      />
    </PaperPanel>
  );
}
