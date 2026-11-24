import type { VariantProps } from '@portfolioforge/engine';
import { isHttps } from '@portfolioforge/schema/marks';
import { marks } from '../../hero/rich';
import type { CertificatesContent } from '../../certificates/schema';
import { Board, away } from './tier2-board';

/** Certificates as paper tiles, each with its year on a round yellow seal, the name and the issuer beside it. */
export default function StudioCertificates({ content, ctx }: VariantProps<CertificatesContent>) {
  return (
    <Board ctx={ctx} kind="certificates" count={content.items.length || undefined}>
      <ul className="st-certs-list" role="list">
        {content.items.map((cert, i) => {
          const year = cert.date?.match(/\d{4}/)?.[0];
          return (
            <li key={i} data-pf-item={i} className="st-tile st-cert-tile">
              {year ? (
                <span className="st-seal" aria-hidden="true">
                  {year}
                </span>
              ) : null}
              <div>
                <h3 className="st-cert-name">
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
              </div>
            </li>
          );
        })}
      </ul>
    </Board>
  );
}
