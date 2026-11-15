import type { VariantProps } from '@portfolioforge/engine';
import type { TestimonialsContent } from '../../testimonials/schema';
import { QuoteStage } from './testimonials-stage';
import { titleOf } from './tier2-scene';

/** One quote on stage at a time, centred, the name and company under a short rule; a row of lamps picks the quote. */
export default function ForgeTestimonials({ content, ctx }: VariantProps<TestimonialsContent>) {
  return (
    <QuoteStage
      id={ctx.headingId}
      title={titleOf(ctx, 'testimonials')}
      items={content.items}
      whoSaidIt={ctx.strings.section.whoSaidIt}
      hold={{ pause: ctx.strings.game.pause, resume: ctx.strings.game.resume }}
    />
  );
}
