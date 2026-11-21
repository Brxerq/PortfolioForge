import { AwardIcon } from 'lucide-react';
import { Picture, type VariantProps } from '@portfolioforge/engine';
import { IconTile, Panel, PanelContent, PanelHeading } from '@portfolioforge/themes/classic';
import { isHttps } from '@portfolioforge/schema/marks';
import { marks } from '../../hero/rich';
import type { CertificatesContent } from '../schema';

export default function Classic({ content, ctx }: VariantProps<CertificatesContent>) {
  return (
    <Panel>
      <PanelHeading
        id={ctx.headingId.replace(/-title$/, '')}
        title={ctx.title ?? 'Certificates'}
        sup={content.items.length}
      />
      <PanelContent>
        <ul className="space-y-3">
          {content.items.map((cert, index) => {
            const external = isHttps(cert.link);
            return (
              <li key={index} data-pf-item={index} className="flex items-start gap-3">
                <IconTile>
                  {cert.logo ? (
                    <Picture
                      image={cert.logo}
                      assets={ctx.assets}
                      basePath={ctx.basePath}
                      fallbackAlt=""
                      className="!size-full object-cover"
                    />
                  ) : (
                    <AwardIcon />
                  )}
                </IconTile>
                <div className="min-w-0">
                  <h3 className="text-base font-medium text-balance">
                    {cert.link ? (
                      <a
                        href={cert.link}
                        className="text-foreground no-underline hover:underline"
                        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      >
                        {marks(cert.name)}
                        {external ? <span className="sr-only">{ctx.strings.section.newTab}</span> : null}
                      </a>
                    ) : (
                      marks(cert.name)
                    )}
                  </h3>
                  <p className="text-sm text-muted-foreground">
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
      </PanelContent>
    </Panel>
  );
}
