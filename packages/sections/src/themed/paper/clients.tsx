import { Fragment } from 'react';
import type { VariantProps } from '@portfolioforge/engine';
import type { ClientsContent } from '../../clients/schema';
import { PaperHeading, PaperPanel } from './kit';

/** Where the work went, set as copy: one run-on paragraph of places in newspaper columns. */
export default function PaperClients({ content, ctx }: VariantProps<ClientsContent>) {
  const { places } = content;
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="clients" opener="running" />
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
