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
  WrenchIcon,
  type LucideIcon
} from 'lucide-react';
import type { VariantProps } from '@portfolioforge/engine';
import type { Words } from '@portfolioforge/themes/words/studio';
import { fill } from '../../fill';
import type { SERVICE_ICONS, ServicesContent } from '../../services/schema';
import { Board, Sticker, away, tones } from './tier2-board';

const ICONS: Record<(typeof SERVICE_ICONS)[number], LucideIcon> = {
  code: CodeXmlIcon,
  design: PaletteIcon,
  writing: PenToolIcon,
  phone: SmartphoneIcon,
  server: ServerIcon,
  data: DatabaseIcon,
  shield: ShieldIcon,
  rocket: RocketIcon,
  tools: WrenchIcon,
  people: UsersIcon,
  cloud: CloudIcon,
  idea: LightbulbIcon
};

/** Tall tiles: a very large icon, the title, the price as a big sticker, the description and a link button. */
export default function StudioServices({ content, ctx, tokens }: VariantProps<ServicesContent>) {
  const t = ctx.strings.section;
  const words = ctx.words as Words;
  const tone = tones(tokens);
  return (
    <Board ctx={ctx} kind="services">
      <ul className="sb-items" role="list">
        {content.items.map((service, i) => {
          const Icon = service.icon ? ICONS[service.icon] : BriefcaseBusinessIcon;
          return (
            <li key={i} data-pf-item={i} data-tile="t" className="sb-service" data-tone={tone(i)}>
              <Icon aria-hidden className="sb-service-icon" />
              {service.price ? (
                <Sticker className="sb-price">
                  <span className="sr-only">{t.price}</span>
                  {service.price}
                </Sticker>
              ) : null}
              <h3 className="st-title sb-big">
                <bdi>{service.title}</bdi>
              </h3>
              <p dir="auto">{service.description}</p>
              {service.link ? (
                <a href={service.link} className="pf-btn sb-btn" {...away(service.link)}>
                  <span aria-hidden="true">{words.servicesDetails}</span>
                  <span className="sr-only">
                    {fill(words.labelled, { label: words.servicesDetails, text: service.title })}
                    {service.link.startsWith('https://') ? t.newTab : null}
                  </span>
                </a>
              ) : null}
            </li>
          );
        })}
      </ul>
    </Board>
  );
}
