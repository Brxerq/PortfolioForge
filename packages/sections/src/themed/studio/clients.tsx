import type { VariantProps } from '@portfolioforge/engine';
import type { ClientsContent } from '../../clients/schema';
import { fill } from '../../fill';
import { ClientsTiles } from './clients-view';
import { Board, tones } from './tier2-board';

/** A tall map tile beside a block of small numbered place tiles, each its own colour. */
export default function StudioClients({ content, ctx, tokens }: VariantProps<ClientsContent>) {
  const t = ctx.strings.section;
  const tone = tones(tokens);
  return (
    <Board ctx={ctx} kind="clients" className="sb-clients">
      <p className="sb-tile sb-s sb-fact" data-tone="2">
        {fill(content.places.length === 1 ? t.placesOne : t.places, { count: content.places.length })}
      </p>
      <ClientsTiles {...content} tones={content.places.map((_, i) => tone(i + 1))} t={t} />
    </Board>
  );
}
