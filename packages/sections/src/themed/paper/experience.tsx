import type { VariantProps } from '@portfolioforge/engine';
import type { ExperienceContent } from '../../experience/schema';
import { entries, PaperHeading, PaperPanel, paperWords } from './kit';
import { CvTable } from './experience-table';

/** The CV as ruled rows across the sheet: the span and company on the start side, the roles beside them. Logos are left out. */
export default function Cv({ content, ctx }: VariantProps<ExperienceContent>) {
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="experience" opener="running" kicker={entries(ctx, content.items.length)} />
      <CvTable
        id={ctx.headingId.replace(/-title$/, '')}
        t={ctx.strings.section}
        language={ctx.language}
        filed={paperWords(ctx).filed}
        entries={content.items.map((item, index) => ({ item, index }))}
      />
    </PaperPanel>
  );
}
