import { Fragment } from 'react';
import type { VariantProps } from '@portfolioforge/engine';
import type { ClientsContent } from '../../clients/schema';
import { fill } from '../../fill';
import { PaperHeading, PaperPanel, paperWords } from './kit';

/** Where the work went, set as copy: home first, then one run-on paragraph of places in newspaper columns. */
export default function PaperClients({ content, ctx }: VariantProps<ClientsContent>) {
  const { home, places } = content;
  const w = paperWords(ctx);
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="clients" opener="running" />
      <p className="pp-label p2-home">{fill(w.clientsHome, { home: home.label })}</p>
      {places.length ? (
        <p className="p2-runon" dir="auto">
          {places.map((p, i) => (
            <Fragment key={i}>
              {i ? ' ' : null}
              <span data-pf-item={i} className="p2-place">
                <strong className="p2-place-name">
                  <bdi>{p.name}</bdi>
                </strong>
                {p.description ? (
                  <>
                    {' '}
                    <bdi>{p.description}</bdi>
                  </>
                ) : null}
              </span>
            </Fragment>
          ))}
        </p>
      ) : null}
    </PaperPanel>
  );
}
