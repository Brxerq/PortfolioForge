import {
  BriefcaseBusinessIcon,
  CloudIcon,
  CodeXmlIcon,
  DatabaseIcon,
  LightbulbIcon,
  PaletteIcon,
  PenToolIcon,
  RocketIcon,
  ServerIcon,
  ShieldIcon,
  SmartphoneIcon,
  UsersIcon,
  WrenchIcon
} from 'lucide-react';
import type { ReactNode } from 'react';
import type { VariantProps } from '@portfolioforge/engine';
import { IconTile, Panel, PanelHeading } from '@portfolioforge/themes/classic';
import { isHttps } from '@portfolioforge/schema/marks';
import { marks } from '../../hero/rich';
import type { SERVICE_ICONS, ServicesContent } from '../schema';

const ICONS: Record<(typeof SERVICE_ICONS)[number], ReactNode> = {
  code: <CodeXmlIcon />,
  design: <PaletteIcon />,
  writing: <PenToolIcon />,
  phone: <SmartphoneIcon />,
  server: <ServerIcon />,
  data: <DatabaseIcon />,
  shield: <ShieldIcon />,
  rocket: <RocketIcon />,
  tools: <WrenchIcon />,
  people: <UsersIcon />,
  cloud: <CloudIcon />,
  idea: <LightbulbIcon />
};

export default function Classic({ content, ctx }: VariantProps<ServicesContent>) {
  return (
    <Panel>
      <PanelHeading id={ctx.headingId.replace(/-title$/, '')} title={ctx.title ?? 'Services'} />
      <ul>
        {content.items.map((service, index) => {
          const external = isHttps(service.link);
          return (
            <li
              key={index}
              data-pf-item={index}
              className="flex border-b border-line transition-[background-color] duration-150 ease-out last:border-b-0 hover:bg-accent-muted"
            >
              <IconTile className="mx-4 mt-4">
                {service.icon ? ICONS[service.icon] : <BriefcaseBusinessIcon />}
              </IconTile>
              <div className="min-w-0 flex-1 space-y-2 border-l border-dashed border-line p-4">
                <div className="flex items-start gap-3">
                  <h3 className="min-w-0 flex-1 leading-snug font-medium text-balance">
                    {service.link ? (
                      <a
                        href={service.link}
                        className="text-foreground no-underline hover:underline"
                        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      >
                        {marks(service.title)}
                        {external ? <span className="sr-only">{ctx.strings.section.newTab}</span> : null}
                      </a>
                    ) : (
                      marks(service.title)
                    )}
                  </h3>
                  {service.price ? (
                    <p className="shrink-0 font-mono text-xs leading-6 text-muted-foreground">
                      <span className="sr-only">{ctx.strings.section.price}</span>
                      {service.price}
                    </p>
                  ) : null}
                </div>
                <p className="text-sm text-pretty text-muted-foreground">
                  <bdi>{marks(service.description)}</bdi>
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
