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
import { rich } from '../../hero/rich';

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

/** One scene, no heading: the bio as large centred text, its first paragraph lit; the lines as glyphs on a rule. */
export default function ForgeAbout({ content, ctx }: VariantProps<AboutContent>) {
  const { profile, strings } = ctx;
  const glyph = (key: string, icon: ReactNode, text: ReactNode, index?: number) => (
    <li key={key} className="forge-glyph" data-pf-item={index}>
      <span className="forge-glyph-icon" aria-hidden>
        {icon}
      </span>
      <span>{text}</span>
    </li>
  );
  return (
    <div className="forge-scene forge-about" data-slot="panel">
      <h2 id={ctx.headingId} className="sr-only">
        {ctx.title}
      </h2>
      {profile.bio.length ? (
        <div className="forge-bio forge-narrow">
          {profile.bio.map((paragraph, i) => (
            <p key={i}>{rich(paragraph, 'font-semibold')}</p>
          ))}
        </div>
      ) : null}
      <ul className="forge-glyphs forge-col">
        {content.items.map((item, index) =>
          glyph(
            `i${index}`,
            ICONS[item.icon],
            <>
              {item.text}
              {item.at ? (
                <>
                  {' '}
                  <span aria-label={strings.section.at}>@</span>{' '}
                  {item.at.href ? (
                    <a href={item.at.href} target="_blank" rel="noopener noreferrer">
                      {item.at.label}
                    </a>
                  ) : (
                    item.at.label
                  )}
                </>
              ) : null}
            </>,
            index
          )
        )}
        {content.showLocation && profile.location ? glyph('location', <MapPinIcon />, profile.location) : null}
        {content.showEmail && profile.email
          ? glyph('email', <MailIcon />, <a href={`mailto:${profile.email}`}>{profile.email}</a>)
          : null}
        {content.showAvailability && profile.availability
          ? glyph('availability', <RadioIcon />, profile.availability)
          : null}
      </ul>
      <hr className="forge-rule forge-col" />
    </div>
  );
}
