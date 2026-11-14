import type { VariantProps } from '@portfolioforge/engine';
import type { CertificatesContent } from '../../certificates/schema';
import { NewTab, outside, PaperHeading, words } from './tier2-kit';

/** A ruled credentials table: name, issuer, date and a verify link. Logos are left out. Rows stack on a phone. */
export default function PaperCertificates({ content, ctx }: VariantProps<CertificatesContent>) {
  const w = words(ctx);
  return (
    <div data-slot="panel" className="p2">
      <PaperHeading ctx={ctx} kind="certificates" />
      {content.items.length ? (
        <div className="p2-ledger-head p2-label" aria-hidden>
          <span>{w.certsName}</span>
          <span>{w.certsIssuer}</span>
          <span>{w.certsDate}</span>
          <span />
        </div>
      ) : null}
      <ul className="p2-ledger">
        {content.items.map((c, i) => (
          <li key={i} data-pf-item={i} className="p2-entry p2-ledger-row">
            <h3 className="p2-ledger-name">{c.name}</h3>
            <p className="p2-label">{c.issuer}</p>
            <p className="p2-label p2-figures">{c.date}</p>
            {c.link ? (
              <a href={c.link} className="p2-label p2-more" {...outside(c.link)}>
                {w.certsVerify}
                <span className="sr-only">: {c.name}</span>
                <NewTab href={c.link} ctx={ctx} />
              </a>
            ) : (
              <span />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
