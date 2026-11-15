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
import type { SERVICE_ICONS, ServicesContent } from '../../services/schema';
import { Scene, SceneTitle, titleOf } from './tier2-scene';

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

/** A row of equal plinths (up to four a row): a glowing icon on top, the title, what the client gets, a lit price. */
export default function ForgeServices({ content, ctx }: VariantProps<ServicesContent>) {
  return (
    <Scene layout="services">
      <SceneTitle id={ctx.headingId} title={titleOf(ctx, 'services')} />
      <ul className="fg-plinths">
        {content.items.map((service, index) => {
          const external = service.link?.startsWith('https://');
          return (
            <li key={index} data-pf-item={index} className="fg-plinth forge-plinth">
              <span className="fg-lamp-icon" aria-hidden>
                {service.icon ? ICONS[service.icon] : <BriefcaseBusinessIcon />}
              </span>
              <h3 className="fg-item-title">
                {service.link ? (
                  <a href={service.link} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    {service.title}
                    {external ? <span className="sr-only">{ctx.strings.section.newTab}</span> : null}
                  </a>
                ) : (
                  service.title
                )}
              </h3>
              <p className="fg-body">{service.description}</p>
              {service.price ? (
                <p className="fg-price">
                  <span className="sr-only">{ctx.strings.section.price}</span>
                  {service.price}
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>
    </Scene>
  );
}
