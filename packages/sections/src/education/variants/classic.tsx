import { AwardIcon } from 'lucide-react';
import { Picture, type VariantProps } from '@portfolioforge/engine';
import { IconTile, Panel, PanelHeading } from '@portfolioforge/themes/classic';
import { marks } from '../../hero/rich';
import { EducationItem } from '../item';
import type { EducationContent } from '../schema';

export default function Classic({ content, ctx }: VariantProps<EducationContent>) {
  return (
    <Panel>
      <PanelHeading id={ctx.headingId.replace(/-title$/, '')} title={ctx.title ?? 'Education'} />
      <div className="space-y-4 px-4 py-4">
        {content.items.map((item, index) => (
          <EducationItem
            key={index}
            index={index}
            item={item}
            t={ctx.strings.section}
            logo={
              item.logo ? (
                <Picture
                  image={item.logo}
                  assets={ctx.assets}
                  basePath={ctx.basePath}
                  fallbackAlt=""
                  className="!size-full object-contain"
                />
              ) : null
            }
          />
        ))}
      </div>
      {content.certifications.length > 0 ? (
        <div className="border-t border-line px-4 py-4">
          <h3 className="mb-3 font-mono text-xs text-muted-foreground">{ctx.strings.section.certifications}</h3>
          <ul className="space-y-3">
            {content.certifications.map((cert) => (
              <li key={cert.title} className="flex items-start gap-3">
                <IconTile>
                  <AwardIcon />
                </IconTile>
                <div className="min-w-0">
                  <p className="text-base font-medium text-balance">{marks(cert.title)}</p>
                  <p className="text-sm text-muted-foreground">
                    {cert.by} · <span className="tabular-nums">{cert.date}</span>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </Panel>
  );
}
