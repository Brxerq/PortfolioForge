import { AwardIcon } from 'lucide-react';
import { Picture, type VariantProps } from '@portfolioforge/engine';
import { isHttps } from '@portfolioforge/schema/marks';
import type { CertificatesContent } from '../../certificates/schema';
import { marks } from '../../hero/rich';
import { Scene, SceneTitle, titleOf } from './tier2-scene';

/** Each certificate a row: the date at the start, the issuer's mark and the name, the issuer under it. */
export default function ForgeCertificates({ content, ctx }: VariantProps<CertificatesContent>) {
  return (
    <Scene layout="certificates">
      <SceneTitle id={ctx.headingId} title={titleOf(ctx, 'certificates')} />
      <ul className="forge-rows fg-tight">
        {content.items.map((cert, index) => {
          const external = isHttps(cert.link);
          return (
            <li key={index} data-pf-item={index} className="forge-row">
              <p className="forge-label forge-when">
                <bdi className="tabular-nums">{cert.date}</bdi>
              </p>
              <h3 className="forge-title">
                <span className="forge-logo" aria-hidden>
                  {cert.logo ? (
                    <Picture
                      image={cert.logo}
                      assets={ctx.assets}
                      basePath={ctx.basePath}
                      fallbackAlt=""
                      className="size-full object-cover"
                    />
                  ) : (
                    <AwardIcon />
                  )}
                </span>
                {cert.link ? (
                  <a href={cert.link} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    <bdi>{marks(cert.name)}</bdi>
                    {external ? <span className="sr-only">{ctx.strings.section.newTab}</span> : null}
                  </a>
                ) : (
                  <bdi>{marks(cert.name)}</bdi>
                )}
              </h3>
              <p className="forge-label" dir="auto">
                {cert.issuer}
              </p>
            </li>
          );
        })}
      </ul>
    </Scene>
  );
}
