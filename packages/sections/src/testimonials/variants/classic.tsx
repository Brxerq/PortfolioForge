import type { VariantProps } from '@portfolioforge/engine';
import type { TestimonialsContent } from '../schema';
import { TestimonialsView } from '../view';

export default function Classic({ content, ctx }: VariantProps<TestimonialsContent>) {
  return (
    <TestimonialsView
      id={ctx.headingId.replace(/-title$/, '')}
      title={ctx.title ?? 'Testimonials'}
      t={ctx.strings.section}
      {...content}
    />
  );
}
