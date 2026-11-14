import type { VariantProps } from '@portfolioforge/engine';
import type { ClientsContent } from '../../clients/schema';
import { ClientsHops } from './clients-view';
import { Output } from './tier2-kit';

// The spec asks for a flat ASCII map; the land data (earthMask) is not exported from the kit, so this draws the
// shared dotted globe in a terminal pane instead.
export default function TerminalClients({ content, ctx }: VariantProps<ClientsContent>) {
  return (
    <Output ctx={ctx} kind="clients" command="traceroute clients">
      <ClientsHops {...content} t={ctx.strings.section} />
    </Output>
  );
}
