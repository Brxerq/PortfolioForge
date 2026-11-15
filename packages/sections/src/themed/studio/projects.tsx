import { Picture, type VariantProps } from '@portfolioforge/engine';
import { fill } from '../../fill';
import type { ProjectsContent } from '../../projects/schema';
import { tones, titleOf } from './kit';
import { ProjectBoard } from './projects-board';

/** The projects as a bento of numbered colour tiles (projects-board.tsx); the pictures are drawn here, on the server. */
export default function StudioProjects({ content, tokens, ctx }: VariantProps<ProjectsContent>) {
  const tone = tones(tokens);
  const picture = { assets: ctx.assets, basePath: ctx.basePath, fallbackAlt: '' };
  return (
    <ProjectBoard
      ctx={{ headingId: ctx.headingId, title: titleOf(ctx, 'projects') }}
      t={ctx.strings.section}
      close={ctx.strings.shell.close}
      entries={content.items.map((project, index) => ({
        project,
        index,
        tone: tone(index),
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
                fallbackAlt={fill(ctx.strings.section.pictureOf, { title: project.title })}
                className="h-auto max-h-[85vh] w-[min(64rem,90vw)] rounded-md object-contain"
              />
            )
          }))
      }))}
    />
  );
}
