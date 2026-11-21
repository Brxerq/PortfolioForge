import { Picture, type VariantProps } from '@portfolioforge/engine';
import { isHttps } from '@portfolioforge/schema/marks';
import { marks } from '../../hero/rich';
import type { CertificatesContent } from '../../certificates/schema';
import { Board, away } from './tier2-board';

/** Certificates in columns: the logo, the name in bold, the issuer and the date under it. */
export default function StudioCertificates({ content, ctx }: VariantProps<CertificatesContent>) {
  return (
    <Board ctx={ctx} kind="certificates">
      <ul className="st-cols" role="list">
        {content.items.map((cert, i) => (
          <li key={i} data-pf-item={i} className="st-cert">
            {cert.logo ? (
              <span className="st-logo" aria-hidden>
                <Picture image={cert.logo} assets={ctx.assets} basePath={ctx.basePath} fallbackAlt="" />
              </span>
            ) : null}
            <h3 className="st-pos-title">
              {cert.link ? (
                <a href={cert.link} {...away(cert.link)}>
                  <bdi>{marks(cert.name)}</bdi>
                  {isHttps(cert.link) ? <span className="sr-only">{ctx.strings.section.newTab}</span> : null}
                </a>
              ) : (
                <bdi>{marks(cert.name)}</bdi>
              )}
            </h3>
            <p className="st-meta">
              <bdi>{cert.issuer}</bdi>
              {cert.date ? (
                <>
                  {' · '}
                  <span className="tabular-nums">{cert.date}</span>
                </>
              ) : null}
            </p>
          </li>
        ))}
      </ul>
    </Board>
  );
}
