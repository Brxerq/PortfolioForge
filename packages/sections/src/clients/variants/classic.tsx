import type { VariantProps } from '@portfolioforge/engine';
import type { ClientsContent } from '../schema';
import { ClientsView } from '../view';

export default function Classic({ content, ctx }: VariantProps<ClientsContent>) {
  return (
    <ClientsView
      id={ctx.headingId.replace(/-title$/, '')}
      title={ctx.title ?? 'Clients'}
      t={ctx.strings.section}
      {...content}
    />
  );
}
