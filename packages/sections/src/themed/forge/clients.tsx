import type { VariantProps } from '@portfolioforge/engine';
import { fill } from '../../fill';
import type { ClientsContent } from '../../clients/schema';
import { Scene, SceneTitle, titleOf } from './tier2-scene';

/** Where the person is based, then the places they worked for as a list of names with what was done there. */
export default function ForgeClients({ content, ctx }: VariantProps<ClientsContent>) {
  const t = ctx.strings.section;
  const title = titleOf(ctx, 'clients');
  return (
    <Scene layout="clients">
      <SceneTitle id={ctx.headingId} title={title} />
      <p className="forge-label" dir="auto">
        {fill(t.basedIn, { home: content.home.label })}
      </p>
      <ul className="fg-names" aria-label={t.clientPlaces}>
        {content.places.map((c, i) => (
          <li key={i} data-pf-item={i}>
            <span className="fg-name" dir="auto">
              {c.name}
            </span>
            {c.description ? (
              <span className="forge-label" dir="auto">
                {c.description}
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </Scene>
  );
}
