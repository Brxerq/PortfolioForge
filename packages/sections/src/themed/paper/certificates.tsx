import type { VariantProps } from '@portfolioforge/engine';
import { plain } from '@portfolioforge/schema/marks';
import type { CertificatesContent } from '../../certificates/schema';
import { marks } from '../../hero/rich';
import { PaperHeading, PaperPanel, paperWords } from './kit';
import { NewTab, outside } from './tier2-kit';

/** A ruled credentials table: name, issuer, date and a verify link. Logos are left out. Rows stack on a phone. */
export default function PaperCertificates({ content, ctx }: VariantProps<CertificatesContent>) {
  const w = paperWords(ctx);
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="certificates" />
      {content.items.length ? (
        <div className="pp-label p2-ledger-head" aria-hidden>
          <span>{w.certsName}</span>
          <span>{w.certsIssuer}</span>
          <span>{w.certsDate}</span>
        </div>
      ) : null}
      <ul className="p2-ledger">
        {content.items.map((c, i) => (
          <li key={i} data-pf-item={i} className="p2-ledger-row">
            <h3 className="p2-ledger-name">{marks(c.name)}</h3>
            <p className="pp-label">{c.issuer}</p>
            <p className="pp-label p2-figures">{c.date}</p>
            {c.link ? (
              <p className="pp-label">
                <a href={c.link} {...outside(c.link)}>
                  {w.certsVerify}
                  <span className="sr-only">: {plain(c.name)}</span>
                  <NewTab href={c.link} ctx={ctx} />
                </a>
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </PaperPanel>
  );
}
