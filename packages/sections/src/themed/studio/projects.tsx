import { Picture, type VariantProps } from '@portfolioforge/engine';
import { plain } from '@portfolioforge/schema/marks';
import { fill } from '../../fill';
import type { ProjectsContent } from '../../projects/schema';
import type { Words } from '@portfolioforge/themes/words/studio';
import { headOf, inkCount, unitsOf } from './kit';
import { ProjectBoard } from './projects-board';
import { folds } from '../../folds';

/** The projects as a mosaic of site tiles (projects-board.tsx); the pictures are drawn here, on the server. */
export default function StudioProjects({ content, ctx, tokens }: VariantProps<ProjectsContent>) {
  const picture = { assets: ctx.assets, basePath: ctx.basePath, fallbackAlt: '' };
  return (
    <ProjectBoard
      ctx={headOf(ctx, 'projects')}
      t={ctx.strings.section}
      more={(ctx.words as Words).showAllSites}
      fewer={(ctx.words as Words).showFewerSites}
      inks={inkCount(tokens.themeOptions)}
      units={unitsOf(ctx, 'Site')}
      fold={folds(ctx, content)}
      entries={content.items.map((project, index) => ({
        project,
        index,
        cover: project.cover ? <Picture image={project.cover} {...picture} className="size-full object-cover" /> : null,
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
