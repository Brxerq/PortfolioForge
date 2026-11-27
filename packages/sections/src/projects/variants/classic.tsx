import { Picture, type VariantProps } from '@portfolioforge/engine';
import { plain } from '@portfolioforge/schema/marks';
import { fill } from '../../fill';
import type { ProjectsContent } from '../schema';
import { ProjectsView } from '../view';
import { folds } from '../../folds';

export default function Classic({ content, ctx }: VariantProps<ProjectsContent>) {
  const picture = { assets: ctx.assets, basePath: ctx.basePath, fallbackAlt: '' };
  return (
    <ProjectsView
      id={ctx.headingId.replace(/-title$/, '')}
      title={ctx.title ?? 'Projects'}
      t={ctx.strings.section}
      fold={folds(ctx, content)}
      entries={content.items.map((project, index) => ({
        project,
        index,
        logo: project.logo ? <Picture image={project.logo} {...picture} className="!size-full object-cover" /> : null,
        cover: project.cover ? (
          <Picture
            image={project.cover}
            {...picture}
            className="site-shot absolute inset-0 -z-[1] size-full object-cover object-top"
          />
        ) : null,
        // A reference to nothing draws nothing, and must not leave an empty button.
        gallery: (project.gallery ?? [])
          .filter((image) => image.asset.startsWith('builtin:') || image.asset in ctx.assets)
          .map((image) => ({
            thumb: <Picture image={image} {...picture} className="!size-full object-cover" />,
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
