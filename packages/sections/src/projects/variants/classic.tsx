import { Picture, type VariantProps } from '@portfolioforge/engine';
import type { ProjectsContent } from '../schema';
import { ProjectsView } from '../view';

export default function Classic({ content, ctx }: VariantProps<ProjectsContent>) {
  const picture = { assets: ctx.assets, basePath: ctx.basePath, fallbackAlt: '' };
  return (
    <ProjectsView
      id={ctx.headingId.replace(/-title$/, '')}
      title={ctx.title ?? 'Projects'}
      entries={content.items.map((project) => ({
        project,
        logo: project.logo ? <Picture image={project.logo} {...picture} className="!size-full object-cover" /> : null,
        cover: project.cover ? (
          <Picture
            image={project.cover}
            {...picture}
            className="site-shot absolute inset-0 -z-[1] size-full object-cover object-top"
          />
        ) : null
      }))}
    />
  );
}
