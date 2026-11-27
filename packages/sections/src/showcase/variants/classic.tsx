import type { VariantProps } from '@portfolioforge/engine';
import type { ShowcaseContent } from '../schema';
import { ShowcaseView } from '../view';
import { folds } from '../../folds';

export default function Classic({ content, ctx }: VariantProps<ShowcaseContent>) {
  return (
    <ShowcaseView
      id={ctx.headingId.replace(/-title$/, '')}
      title={ctx.title ?? 'Showcase'}
      t={ctx.strings.section}
      fold={folds(ctx, content)}
      {...content}
    />
  );
}
