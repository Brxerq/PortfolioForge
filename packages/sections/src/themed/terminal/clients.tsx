import type { VariantProps } from '@portfolioforge/engine';
import type { ClientsContent } from '../../clients/schema';
import { fill } from '../../fill';
import { ClientsHops } from './clients-view';
import { Output, wordsOf } from './tier2-kit';

export default function TerminalClients({ content, ctx }: VariantProps<ClientsContent>) {
  return (
    <Output ctx={ctx} command="traceroute clients">
      <ClientsHops
        {...content}
        t={ctx.strings.section}
        label={fill(wordsOf(ctx).t2Map, {
          count: new Intl.NumberFormat(ctx.language).format(content.places.length),
          home: content.home.label
        })}
      />
    </Output>
  );
}
