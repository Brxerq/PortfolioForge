import {
  AwardIcon,
  BookOpenIcon,
  BrainIcon,
  BriefcaseBusinessIcon,
  Building2Icon,
  CameraIcon,
  CloudIcon,
  CodeXmlIcon,
  CoffeeIcon,
  DatabaseIcon,
  FlaskConicalIcon,
  Gamepad2Icon,
  GlobeIcon,
  GraduationCapIcon,
  HeartIcon,
  LanguagesIcon,
  LeafIcon,
  LightbulbIcon,
  MailIcon,
  MapPinIcon,
  MicIcon,
  MusicIcon,
  PaletteIcon,
  PenToolIcon,
  PlaneIcon,
  RocketIcon,
  ServerIcon,
  ShieldIcon,
  SmartphoneIcon,
  StarIcon,
  UsersIcon,
  WrenchIcon
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { VariantProps } from '@portfolioforge/engine';
import { marks, rich } from '../../hero/rich';
import type { AboutContent } from '../../about/schema';
import { Board, titleOf } from './kit';

/** The same icon per `icon` id as the kind's own variant. */
const ICONS: Record<AboutContent['items'][number]['icon'], ComponentType<{ 'aria-hidden'?: boolean }>> = {
  code: CodeXmlIcon,
  idea: LightbulbIcon,
  work: BriefcaseBusinessIcon,
  study: GraduationCapIcon,
  rocket: RocketIcon,
  heart: HeartIcon,
  camera: CameraIcon,
  music: MusicIcon,
  design: PaletteIcon,
  writing: PenToolIcon,
  globe: GlobeIcon,
  people: UsersIcon,
  award: AwardIcon,
  book: BookOpenIcon,
  coffee: CoffeeIcon,
  travel: PlaneIcon,
  game: Gamepad2Icon,
  mic: MicIcon,
  server: ServerIcon,
  data: DatabaseIcon,
  phone: SmartphoneIcon,
  shield: ShieldIcon,
  lab: FlaskConicalIcon,
  language: LanguagesIcon,
  tools: WrenchIcon,
  brain: BrainIcon,
  cloud: CloudIcon,
  nature: LeafIcon,
  building: Building2Icon,
  star: StarIcon
};

/** The bio as one large statement (the first paragraph) and plain text, the facts as a short list beside it. */
export default function StudioAbout({ content, ctx }: VariantProps<AboutContent>) {
  const { profile } = ctx;
  const [lede, ...rest] = profile.bio;
  const facts =
    content.items.length > 0 ||
    (content.showLocation && profile.location) ||
    (content.showEmail && profile.email) ||
    (content.showAvailability && profile.availability);
  return (
    <>
      <h2 id={ctx.headingId} className="sr-only">
        {titleOf(ctx, 'about')}
      </h2>
      <Board className="st-about">
        {profile.bio.length ? (
          <div className="st-bio st-rise">
            <p className="st-lede" dir="auto">
              {rich(lede!, 'font-bold')}
            </p>
            {rest.map((p, i) => (
              <p key={i} dir="auto">
                {rich(p, 'font-semibold')}
              </p>
            ))}
          </div>
        ) : null}
        {facts ? (
          <ul className="st-facts" role="list">
            {content.items.map((item, index) => {
              const Icon = ICONS[item.icon];
              return (
                <li key={index} data-pf-item={index}>
                  <Icon aria-hidden />
                  <p dir="auto">
                    {marks(item.text)}
                    {item.at ? (
                      <>
                        {' '}
                        <span aria-hidden>@</span>
                        <span className="sr-only">{ctx.strings.section.at}</span>
                        {item.at.href ? (
                          <a href={item.at.href} target="_blank" rel="noopener noreferrer" className="font-bold">
                            <bdi>{marks(item.at.label)}</bdi>
                            <span className="sr-only">{ctx.strings.section.newTab}</span>
                          </a>
                        ) : (
                          <bdi className="font-bold">{marks(item.at.label)}</bdi>
                        )}
                      </>
                    ) : null}
                  </p>
                </li>
              );
            })}
            {content.showLocation && profile.location ? (
              <li>
                <MapPinIcon aria-hidden />
                <p dir="auto">{profile.location}</p>
              </li>
            ) : null}
            {content.showEmail && profile.email ? (
              <li>
                <MailIcon aria-hidden />
                <p dir="auto">
                  <a href={`mailto:${profile.email}`} className="font-bold">
                    {profile.email}
                  </a>
                </p>
              </li>
            ) : null}
            {content.showAvailability && profile.availability ? (
              <li>
                <span className="st-dot" aria-hidden />
                <p dir="auto">{profile.availability}</p>
              </li>
            ) : null}
          </ul>
        ) : null}
      </Board>
    </>
  );
}
