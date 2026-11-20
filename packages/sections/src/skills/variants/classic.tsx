import type { ComponentType } from 'react';
import {
  SiCss3,
  SiDocker,
  SiFigma,
  SiGit,
  SiGraphql,
  SiHtml5,
  SiJavascript,
  SiMongodb,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiPython,
  SiReact,
  SiRedis,
  SiTailwindcss,
  SiTypescript
} from 'react-icons/si';
import type { VariantProps } from '@portfolioforge/engine';
import { Panel, PanelHeading } from '@portfolioforge/themes/classic';
import type { SkillsContent } from '../schema';

/** Icons for common names, matched without case. Any other skill shows its first letter. */
const ICONS: Record<string, ComponentType<{ className?: string }>> = {
  css: SiCss3,
  docker: SiDocker,
  figma: SiFigma,
  git: SiGit,
  graphql: SiGraphql,
  html: SiHtml5,
  javascript: SiJavascript,
  mongodb: SiMongodb,
  'next.js': SiNextdotjs,
  'node.js': SiNodedotjs,
  postgresql: SiPostgresql,
  python: SiPython,
  react: SiReact,
  redis: SiRedis,
  'tailwind css': SiTailwindcss,
  typescript: SiTypescript
};

type Items = SkillsContent['items'];

export default function Classic({ content, ctx }: VariantProps<SkillsContent>) {
  const id = ctx.headingId.replace(/-title$/, '');
  return (
    <Panel>
      <PanelHeading id={id} title={ctx.title ?? 'Skills'} />

      <div className="relative [--badge-height:1.75rem] [--col-left-width:12rem]">
        <div
          className="pointer-events-none absolute inset-y-0 start-[var(--col-left-width)] -z-[1] hidden w-px border-e border-dashed border-line sm:block"
          aria-hidden
        />

        {Object.entries(groupByCategory(content.items)).map(([category, items], index) => {
          const categoryId = `${id}-${category
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')}`;

          return (
            <div
              key={category}
              data-pf-item={content.items.findIndex((item) => item.group === category)}
              className="grid items-start gap-y-2 border-b border-line py-4 last:border-none sm:grid-cols-[var(--col-left-width)_1fr]"
            >
              <div id={categoryId} className="ps-4 text-sm leading-[var(--badge-height)]">
                <span className="me-1.5 font-mono text-muted-foreground select-none" aria-hidden>
                  {(index + 1).toString().padStart(2, '0')}
                </span>
                {category}
              </div>

              <ul aria-labelledby={categoryId} className="flex flex-wrap gap-2 px-4">
                {items.map((item) => {
                  const Icon = ICONS[item.name.toLowerCase()];
                  return (
                    <li key={item.name} className="flex">
                      <span
                        data-slot="tag"
                        className="bevel flex h-[var(--badge-height)] items-center gap-1.5 rounded-lg px-2.5 text-[0.8125rem] font-medium text-foreground"
                      >
                        {Icon ? (
                          <Icon className="pointer-events-none size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                        ) : (
                          <span
                            className="grid size-3.5 shrink-0 place-items-center rounded-[0.25rem] bg-border text-[0.5625rem] leading-none text-muted-foreground select-none"
                            aria-hidden
                          >
                            {item.name.charAt(0)}
                          </span>
                        )}
                        {item.name}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

function groupByCategory(items: Items) {
  return items.reduce<Record<string, Items>>((acc, item) => {
    (acc[item.group] ??= []).push(item);
    return acc;
  }, {});
}
