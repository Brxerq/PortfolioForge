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
import type { ReactNode } from 'react';
import type { VariantProps } from '@portfolioforge/engine';
import {
  IntroItem,
  IntroItemContent,
  IntroItemIcon,
  IntroItemLink,
  Panel,
  PanelContent
} from '@portfolioforge/themes/classic';
import { EmailItem } from '../email-item';
import { marks } from '../../hero/rich';
import type { AboutContent } from '../schema';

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

export default function Classic({ content, ctx }: VariantProps<AboutContent>) {
  const { profile } = ctx;
  return (
    <Panel className="screen-line-bottom-none screen-line-top-none">
      <h2 id={ctx.headingId} className="sr-only">
        {ctx.title ?? 'Overview'}
      </h2>
      <PanelContent className="grid gap-y-2.5">
        {content.items.map((item, index) => (
          <IntroItem key={index} data-pf-item={index}>
            <IntroItemIcon>{ICONS[item.icon]}</IntroItemIcon>
            <IntroItemContent>
              {marks(item.text)}
              {item.at ? (
                <>
                  {' '}
                  <span aria-hidden="true">@</span>
                  <span className="sr-only">{ctx.strings.section.at}</span>
                  <IntroItemLink className="ms-0.5" href={item.at.href}>
                    {marks(item.at.label)}
                  </IntroItemLink>
                </>
              ) : null}
            </IntroItemContent>
          </IntroItem>
        ))}

        {content.showLocation && profile.location ? (
          <IntroItem>
            <IntroItemIcon>
              <MapPinIcon />
            </IntroItemIcon>
            <IntroItemContent>{profile.location}</IntroItemContent>
          </IntroItem>
        ) : null}

        {content.showEmail && profile.email ? <EmailItem email={profile.email} t={ctx.strings.section} /> : null}

        {content.showAvailability && profile.availability ? (
          <IntroItem>
            <span className="relative flex size-6 shrink-0 items-center justify-center" aria-hidden>
              <span className="absolute inline-flex size-2.5 animate-ping rounded-full bg-[var(--success)] opacity-50 motion-reduce:animate-none" />
              <span className="relative inline-flex size-1.5 rounded-full bg-[var(--success)]" />
            </span>
            <IntroItemContent>{profile.availability}</IntroItemContent>
          </IntroItem>
        ) : null}
      </PanelContent>
    </Panel>
  );
}
