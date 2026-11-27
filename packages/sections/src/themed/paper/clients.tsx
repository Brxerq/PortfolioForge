import type { VariantProps } from '@portfolioforge/engine';
import type { ClientsContent } from '../../clients/schema';
import { marks } from '../../hero/rich';
import { PaperHeading, PaperPanel } from './kit';

/** Briefs: where the work went, in newspaper columns; each place a small-capital dateline that runs into its note. */
export default function PaperClients({ content, ctx }: VariantProps<ClientsContent>) {
  const { places } = content;
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="clients" />
      {places.length ? (
        <ul className="pp-briefs">
          {places.map((p, i) => (
            <li key={i} data-pf-item={i} dir="auto">
              <h3 className="pp-dateline">
                <bdi>{marks(p.name)}</bdi>
              </h3>
              {p.description ? (
                <p>
                  <span aria-hidden>{' — '}</span>
                  <bdi>{marks(p.description)}</bdi>
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </PaperPanel>
  );
}
