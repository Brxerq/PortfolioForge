import { Picture, type VariantProps } from '@portfolioforge/engine';
import { plain } from '@portfolioforge/schema/marks';
import { fill } from '../../fill';
import type { ProjectsContent } from '../../projects/schema';
import { Heading } from './parts';
import { ForgeWork } from './projects-view';
import { folds } from '../../folds';

/** A full-bleed showcase strip of tall slabs: one in focus in the middle, lit, the rest smaller and dim. */
export default function ForgeProjects({ content, ctx }: VariantProps<ProjectsContent>) {
  const picture = { assets: ctx.assets, basePath: ctx.basePath, fallbackAlt: '' };
  return (
    <div className="forge-scene forge-projects" data-slot="panel" data-wide="">
      <Heading ctx={ctx} />
      <ForgeWork
        t={ctx.strings.section}
        fold={folds(ctx, content)}
        entries={content.items.map((project, index) => ({
          project,
          index,
          cover: project.cover ? (
            <Picture image={project.cover} {...picture} className="size-full object-cover object-top" />
          ) : project.logo ? (
            <Picture image={project.logo} {...picture} className="forge-proj-logo object-contain" />
          ) : null,
          // A reference to nothing draws nothing, and must not leave an empty button.
          gallery: (project.gallery ?? [])
            .filter((image) => image.asset.startsWith('builtin:') || image.asset in ctx.assets)
            .map((image) => ({
              thumb: <Picture image={image} {...picture} className="size-full object-cover" />,
              full: (
                <Picture
                  image={image}
                  {...picture}
                  fallbackAlt={fill(ctx.strings.section.pictureOf, { title: plain(project.title) })}
                  className="h-auto max-h-[85vh] w-[min(64rem,90vw)] rounded-md object-contain"
                />
              )
            }))
        }))}
      />
    </div>
  );
}
