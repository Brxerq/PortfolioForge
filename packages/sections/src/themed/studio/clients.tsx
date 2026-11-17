import type { VariantProps } from '@portfolioforge/engine';
import type { Words } from '@portfolioforge/themes/words/studio';
import type { ClientsContent } from '../../clients/schema';
import { fill } from '../../fill';
import { marks } from '../../hero/rich';
import { Board } from './tier2-board';

/** Where the person is, then each place large with the work done there beside it. */
export default function StudioClients({ content, ctx }: VariantProps<ClientsContent>) {
  return (
    <Board ctx={ctx} kind="clients">
      <p className="st-lede st-rise" dir="auto">
        {fill((ctx.words as Words).basedIn, { home: content.home.label })}
      </p>
      <ul className="st-rows" role="list" aria-label={ctx.strings.section.clientPlaces}>
        {content.places.map((place, i) => (
          <li key={i} data-pf-item={i} className="st-row">
            <h3 className="st-row-lead st-row-title">
              <bdi>{marks(place.name)}</bdi>
            </h3>
            {place.description ? (
              <p className="st-row-body" dir="auto">
                {marks(place.description)}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </Board>
  );
}
