import { Picture, type VariantProps } from '@portfolioforge/engine';
import { fill } from '../../fill';
import type { ExperienceContent } from '../../experience/schema';
import { ForgeRail } from './experience-view';
import { Heading } from './parts';

/** A forged rail down the middle of the stage; each company a glowing node with its slab hanging off one side. */
export default function ForgeExperience({ content, ctx }: VariantProps<ExperienceContent>) {
  return (
    <div className="forge-scene" data-slot="panel">
      <Heading ctx={ctx} />
      <ForgeRail
        id={ctx.headingId.replace(/-title$/, '')}
        t={ctx.strings.section}
        entries={content.items.map((item, index) => ({
          item,
          index,
          logo: item.logo ? (
            <Picture
              image={item.logo}
              assets={ctx.assets}
              basePath={ctx.basePath}
              fallbackAlt={fill(ctx.strings.section.logo, { company: item.company })}
              className="size-full rounded-[inherit] object-cover"
            />
          ) : null
        }))}
      />
    </div>
  );
}
