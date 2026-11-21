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
import { isHttps } from '@portfolioforge/schema/marks';
import { marks } from '../../hero/rich';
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

/** Each service a row: its mark and title, what the client gets, and the price at the end. */
export default function ForgeServices({ content, ctx }: VariantProps<ServicesContent>) {
  return (
    <Scene layout="services">
      <SceneTitle id={ctx.headingId} title={titleOf(ctx, 'services')} />
      <ul className="fg-services">
        {content.items.map((service, index) => {
          const external = isHttps(service.link);
          return (
            <li key={index} data-pf-item={index}>
              <h3 className="forge-title">
                <span className="fg-mark" aria-hidden>
                  {service.icon ? ICONS[service.icon] : <BriefcaseBusinessIcon />}
                </span>
                {service.link ? (
                  <a href={service.link} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    <bdi>{marks(service.title)}</bdi>
                    {external ? <span className="sr-only">{ctx.strings.section.newTab}</span> : null}
                  </a>
                ) : (
                  <bdi>{marks(service.title)}</bdi>
                )}
              </h3>
              <p className="forge-body" dir="auto">
                {marks(service.description)}
              </p>
              {service.price ? (
                <p className="fg-price">
                  <span className="sr-only">{ctx.strings.section.price}</span>
                  <bdi>{service.price}</bdi>
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>
    </Scene>
  );
}
