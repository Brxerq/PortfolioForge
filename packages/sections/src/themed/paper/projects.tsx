import { Picture, type VariantProps } from '@portfolioforge/engine';
import { fill } from '../../fill';
import type { ProjectsContent } from '../../projects/schema';
import { PaperHeading, PaperPanel, paperWords } from './kit';
import { Feature } from './projects-feature';

/** A feature article for one project, then a contents list of the others with page numbers. */
export default function Magazine({ content, ctx }: VariantProps<ProjectsContent>) {
  const picture = { assets: ctx.assets, basePath: ctx.basePath, fallbackAlt: '' };
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} title="Projects" />
      <Feature
        id={ctx.headingId.replace(/-title$/, '')}
        t={ctx.strings.section}
        words={paperWords(ctx)}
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
                  fallbackAlt={fill(ctx.strings.section.pictureOf, { title: project.title })}
                  className="h-auto max-h-[85vh] w-[min(64rem,90vw)] object-contain"
                />
              )
            }))
        }))}
      />
    </PaperPanel>
  );
}
