import type { VariantProps } from '@portfolioforge/engine';
import { plain } from '@portfolioforge/schema/marks';
import type { CertificatesContent } from '../../certificates/schema';
import { marks } from '../../hero/rich';
import { PaperHeading, PaperPanel, paperWords } from './kit';
import { NewTab, outside } from './tier2-kit';

/** A ledger of credentials: the name and issuer on the start side, the date (and a verify link) on the end. Logos are left out. */
export default function PaperCertificates({ content, ctx }: VariantProps<CertificatesContent>) {
  const w = paperWords(ctx);
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="certificates" />
      <ul className="pp-ledger pp-credentials">
        {content.items.map((c, i) => (
          <li key={i} data-pf-item={i}>
            <div>
              <h3 className="pp-credential">{marks(c.name)}</h3>
              <p className="pp-label">
                <span className="sr-only">{w.certsIssuer}: </span>
                <bdi>{c.issuer}</bdi>
              </p>
            </div>
            <div>
              {c.date ? (
                <p className="pp-dates">
                  <span className="sr-only">{w.certsDate}: </span>
                  {c.date}
                </p>
              ) : null}
              {c.link ? (
                <p className="pp-label">
                  <a href={c.link} className="pp-grow" {...outside(c.link)}>
                    {w.certsVerify}
                    <span className="sr-only">: {plain(c.name)}</span>
                    <NewTab href={c.link} ctx={ctx} />
                  </a>
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </PaperPanel>
  );
}
