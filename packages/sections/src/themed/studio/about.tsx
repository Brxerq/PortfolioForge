import type { CSSProperties } from 'react';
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
import { rich } from '../../hero/rich';
import type { AboutContent } from '../../about/schema';
import { Board, tones, titleOf } from './kit';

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

/** A wide bio tile beside small fact tiles: one per overview line, then the place, the email and the status. */
export default function StudioAbout({ content, tokens, ctx }: VariantProps<AboutContent>) {
  const { profile } = ctx;
  const tone = tones(tokens);
  // The small tiles sit two to a row beside the bio on a wide screen; the bio is as tall as they are.
  const small =
    content.items.length +
    Number(!!(content.showLocation && profile.location)) +
    Number(!!(content.showEmail && profile.email)) +
    Number(!!(content.showAvailability && profile.availability));
  return (
    <>
      <h2 id={ctx.headingId} className="sr-only">
        {titleOf(ctx, 'about')}
      </h2>
      <Board>
        {profile.bio.length ? (
          <div
            data-tile="w"
            className="st-bio"
            style={{ '--st-rows': Math.max(2, Math.ceil(small / 2)) } as CSSProperties}
          >
            {profile.bio.map((p, i) => (
              <p key={i}>{rich(p, 'font-semibold')}</p>
            ))}
          </div>
        ) : null}
        {content.items.map((item, index) => {
          const Icon = ICONS[item.icon];
          return (
            <div key={index} data-pf-item={index} data-tile="s" data-tone={tone(index)} className="st-fact">
              <span className="st-icon">
                <Icon aria-hidden />
              </span>
              <p>
                {item.text}
                {item.at ? (
                  <>
                    {' '}
                    <span aria-hidden>@</span>
                    <span className="sr-only">{ctx.strings.section.at}</span>
                    {item.at.href ? (
                      <a href={item.at.href} target="_blank" rel="noopener noreferrer" className="font-semibold">
                        {item.at.label}
                      </a>
                    ) : (
                      <span className="font-semibold">{item.at.label}</span>
                    )}
                  </>
                ) : null}
              </p>
            </div>
          );
        })}
        {content.showLocation && profile.location ? (
          <div data-tile="s" className="st-fact">
            <span className="st-icon">
              <MapPinIcon aria-hidden />
            </span>
            <p>{profile.location}</p>
          </div>
        ) : null}
        {content.showEmail && profile.email ? (
          <div data-tile="s" className="st-fact">
            <span className="st-icon">
              <MailIcon aria-hidden />
            </span>
            <p>
              <a href={`mailto:${profile.email}`} className="font-semibold">
                {profile.email}
              </a>
            </p>
          </div>
        ) : null}
        {content.showAvailability && profile.availability ? (
          <div data-tile="s" className="st-fact st-status-tile">
            <p className="st-status">
              <span className="st-dot" aria-hidden />
              {profile.availability}
            </p>
          </div>
        ) : null}
      </Board>
    </>
  );
}
