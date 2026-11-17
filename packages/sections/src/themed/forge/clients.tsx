import type { VariantProps } from '@portfolioforge/engine';
import type { ClientsContent } from '../../clients/schema';
import { marks } from '../../hero/rich';
import { Scene, SceneTitle, titleOf } from './tier2-scene';

/**
 * The places the person worked for, as a list of names with what was done there. No "pick a place" line: these
 * names are not a map to pick from.
 */
export default function ForgeClients({ content, ctx }: VariantProps<ClientsContent>) {
  const t = ctx.strings.section;
  const title = titleOf(ctx, 'clients');
  return (
    <Scene layout="clients">
      <SceneTitle id={ctx.headingId} title={title} />
      <ul className="fg-names" aria-label={t.clientPlaces}>
        {content.places.map((c, i) => (
          <li key={i} data-pf-item={i}>
            <span className="fg-name" dir="auto">
              {marks(c.name)}
            </span>
            {c.description ? (
              <span className="forge-label" dir="auto">
                {marks(c.description)}
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </Scene>
  );
}
