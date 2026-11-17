import { Picture, type VariantProps } from '@portfolioforge/engine';
import { plain } from '@portfolioforge/schema/marks';
import { fill } from '../../fill';
import type { ProjectsContent } from '../../projects/schema';
import { titleOf } from './kit';
import { ProjectBoard } from './projects-board';

/** The projects as large pictures two to a row (projects-board.tsx); the pictures are drawn here, on the server. */
export default function StudioProjects({ content, ctx }: VariantProps<ProjectsContent>) {
  const picture = { assets: ctx.assets, basePath: ctx.basePath, fallbackAlt: '' };
  return (
    <ProjectBoard
      ctx={{ headingId: ctx.headingId, title: titleOf(ctx, 'projects') }}
      t={ctx.strings.section}
      close={ctx.strings.shell.close}
      entries={content.items.map((project, index) => ({
        project,
        index,
        cover: project.cover ? (
          <Picture image={project.cover} {...picture} className="size-full object-cover object-top" />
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
  );
}
