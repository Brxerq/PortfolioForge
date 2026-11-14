import { AwardIcon } from 'lucide-react';
import { Picture, type VariantProps } from '@portfolioforge/engine';
import type { CertificatesContent } from '../../certificates/schema';
import { Scene, SceneTitle, titleOf } from './tier2-scene';

/** Round medals hanging on short cords from one long glowing rule: the logo in the medal, a tag with the rest. */
export default function ForgeCertificates({ content, ctx }: VariantProps<CertificatesContent>) {
  return (
    <Scene layout="certificates">
      <SceneTitle id={ctx.headingId} title={titleOf(ctx, 'certificates')} />
      {/* On a phone the row scrolls sideways, so it takes focus (a medal without a link has none). */}
      <ul className="fg-medals" tabIndex={0} aria-label={titleOf(ctx, 'certificates')}>
        {content.items.map((cert, index) => {
          const external = cert.link?.startsWith('https://');
          return (
            <li key={index} data-pf-item={index} className="fg-medal">
              <span className="fg-medal-face" aria-hidden>
                {cert.logo ? (
                  <Picture image={cert.logo} assets={ctx.assets} basePath={ctx.basePath} fallbackAlt="" />
                ) : (
                  <AwardIcon />
                )}
              </span>
              <div className="fg-medal-tag">
                <h3 className="fg-item-title">
                  {cert.link ? (
                    <a href={cert.link} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                      {cert.name}
                      {external ? <span className="sr-only">{ctx.strings.section.newTab}</span> : null}
                    </a>
                  ) : (
                    cert.name
                  )}
                </h3>
                <p className="forge-label">
                  {cert.issuer}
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
    </Scene>
  );
}
