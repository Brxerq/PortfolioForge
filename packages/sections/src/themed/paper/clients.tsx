import type { VariantProps } from '@portfolioforge/engine';
import type { ClientsContent } from '../../clients/schema';
import { fill } from '../../fill';
import { PaperHeading, PaperPanel, paperWords } from './kit';

/** Where the work went: home first, then each place by name with its line. Words, not a map. */
export default function PaperClients({ content, ctx }: VariantProps<ClientsContent>) {
  const { home, places } = content;
  const w = paperWords(ctx);
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="clients" />
      <p className="pp-label p2-home">{fill(w.clientsHome, { home: home.label })}</p>
      {places.length ? (
        <ul className="p2-places" aria-label={ctx.strings.section.clientPlaces}>
          {places.map((p, i) => (
            <li key={i} data-pf-item={i} className="p2-place">
              <h3 className="pp-title">
                <bdi>{p.name}</bdi>
              </h3>
              {p.description ? (
                <p dir="auto" className="pp-note">
                  {p.description}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </PaperPanel>
  );
}
