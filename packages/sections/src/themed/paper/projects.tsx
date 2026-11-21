import { Picture, type VariantProps } from '@portfolioforge/engine';
import { plain } from '@portfolioforge/schema/marks';
import { fill } from '../../fill';
import type { ProjectsContent } from '../../projects/schema';
import { entries, PaperHeading, PaperPanel, paperWords } from './kit';
import { Feature } from './projects-feature';

/** A front page of projects: a lead story, a side column, rows of three, and client sites in their own box. */
export default function Magazine({ content, ctx }: VariantProps<ProjectsContent>) {
  const picture = { assets: ctx.assets, basePath: ctx.basePath, fallbackAlt: '' };
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="projects" opener="running" kicker={entries(ctx, content.items.length)} />
      <Feature
        t={ctx.strings.section}
        offline={paperWords(ctx).offline}
        entries={content.items.map((project, index) => ({
          project,
          index,
          cover: project.cover ? <Picture image={project.cover} {...picture} /> : null,
          // A reference to nothing draws nothing.
          gallery: (project.gallery ?? [])
            .filter((image) => image.asset.startsWith('builtin:') || image.asset in ctx.assets)
            .map((image) => ({
              thumb: <Picture image={image} {...picture} />,
              full: (
                <Picture
                  image={image}
                  {...picture}
                  fallbackAlt={fill(ctx.strings.section.pictureOf, { title: plain(project.title) })}
                  className="h-auto max-h-[85vh] w-[min(64rem,90vw)] object-contain"
                />
              )
            }))
        }))}
      />
    </PaperPanel>
  );
}
