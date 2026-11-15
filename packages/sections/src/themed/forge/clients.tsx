import type { VariantProps } from '@portfolioforge/engine';
import type { ClientsContent } from '../../clients/schema';
import { Planet } from './clients-planet';
import { titleOf } from './tier2-scene';

/** The shared globe as a dark planet lit from above, the picked place on a plinth caption, the places as lamps. */
export default function ForgeClients({ content, ctx }: VariantProps<ClientsContent>) {
  return <Planet id={ctx.headingId} title={titleOf(ctx, 'clients')} t={ctx.strings.section} {...content} />;
}
