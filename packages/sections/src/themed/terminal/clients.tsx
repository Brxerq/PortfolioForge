import type { VariantProps } from '@portfolioforge/engine';
import type { ClientsContent } from '../../clients/schema';
import { marks } from '../../hero/rich';
import { Output } from './tier2-kit';

/** Where the clients are: home first, then one plain row per place, its name and what was made there. */
export default function TerminalClients({ content, ctx }: VariantProps<ClientsContent>) {
  const t = ctx.strings.section;
  return (
    <Output ctx={ctx}>
      <ol className="term-out term2-places" aria-label={t.clientPlaces}>
        {content.places.map((place, i) => (
          <li key={i} data-pf-item={i}>
            <strong className="term2-name">
              <bdi>{marks(place.name)}</bdi>
            </strong>
            {place.description ? (
              <span className="term-dim" dir="auto">
                {marks(place.description)}
              </span>
            ) : null}
          </li>
        ))}
      </ol>
    </Output>
  );
}
