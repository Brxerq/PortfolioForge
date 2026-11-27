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
  RadioIcon,
  RocketIcon,
  ServerIcon,
  ShieldIcon,
  SmartphoneIcon,
  StarIcon,
  UsersIcon,
  WrenchIcon
} from 'lucide-react';
import type { ReactNode } from 'react';
import type { VariantProps } from '@portfolioforge/engine';
import type { AboutContent } from '../../about/schema';
import { marks, rich } from '../../hero/rich';

const ICONS: Record<AboutContent['items'][number]['icon'], ReactNode> = {
  code: <CodeXmlIcon />,
  idea: <LightbulbIcon />,
  work: <BriefcaseBusinessIcon />,
  study: <GraduationCapIcon />,
  rocket: <RocketIcon />,
  heart: <HeartIcon />,
  camera: <CameraIcon />,
  music: <MusicIcon />,
  design: <PaletteIcon />,
  writing: <PenToolIcon />,
  globe: <GlobeIcon />,
  people: <UsersIcon />,
  award: <AwardIcon />,
  book: <BookOpenIcon />,
  coffee: <CoffeeIcon />,
  travel: <PlaneIcon />,
  game: <Gamepad2Icon />,
  mic: <MicIcon />,
  server: <ServerIcon />,
  data: <DatabaseIcon />,
  phone: <SmartphoneIcon />,
  shield: <ShieldIcon />,
  lab: <FlaskConicalIcon />,
  language: <LanguagesIcon />,
  tools: <WrenchIcon />,
  brain: <BrainIcon />,
  cloud: <CloudIcon />,
  nature: <LeafIcon />,
  building: <Building2Icon />,
  star: <StarIcon />
};

/**
 * No visible heading: the bio in two tones (in the hero instead, as its lead, when the page has one), the person's lines under it in mono. The status and the email are left out
 * when the hero and the socials already show them.
 */
export default function ForgeAbout({ content, ctx }: VariantProps<AboutContent>) {
  const { profile, strings } = ctx;
  // What the page already shows above: the hero's status line and an email link among the socials.
  const hero = ctx.sections.find((s) => s.kind === 'hero')?.content as { showAvailability?: boolean } | undefined;
  const statusShown = Boolean(hero?.showAvailability);
  const emailShown =
    ctx.sections.some((s) => s.kind === 'socials') && profile.socials.some((item) => item.kind === 'email');
  const fact = (key: string, icon: ReactNode, text: ReactNode, index?: number) => (
    <li key={key} data-pf-item={index}>
      <span aria-hidden>{icon}</span>
      <span dir="auto">{text}</span>
    </li>
  );
  return (
    <div className="forge-scene forge-about" data-slot="panel">
      <h2 id={ctx.headingId} className="sr-only">
        {ctx.title}
      </h2>
      {profile.bio.length && !hero ? (
        <div className="forge-bio">
          {profile.bio.map((paragraph, i) => (
            <p key={i} dir="auto">
              {rich(paragraph, 'font-semibold')}
            </p>
          ))}
        </div>
      ) : null}
      <ul className="forge-facts">
        {content.items.map((item, index) =>
          fact(
            `i${index}`,
            ICONS[item.icon],
            <>
              {marks(item.text)}
              {item.at ? (
                <>
                  {' '}
                  <span aria-hidden="true">@</span>
                  <span className="sr-only">{strings.section.at}</span>{' '}
                  {item.at.href ? (
                    <a href={item.at.href} target="_blank" rel="noopener noreferrer">
                      <bdi>{marks(item.at.label)}</bdi>
                      <span className="sr-only">{strings.section.newTab}</span>
                    </a>
                  ) : (
                    <bdi>{marks(item.at.label)}</bdi>
                  )}
                </>
              ) : null}
            </>,
            index
          )
        )}
        {content.showLocation && profile.location ? fact('location', <MapPinIcon />, profile.location) : null}
        {content.showEmail && profile.email && !emailShown
          ? fact('email', <MailIcon />, <a href={`mailto:${profile.email}`}>{profile.email}</a>)
          : null}
        {content.showAvailability && profile.availability && !statusShown
          ? fact('availability', <RadioIcon />, profile.availability)
          : null}
      </ul>
    </div>
  );
}
