import { Picture } from '@portfolioforge/engine';
import { FlipSentences } from '@portfolioforge/themes/classic';
import { heroGames } from '../../hero/games/registry';
import { Game, type HeroProps } from '../../hero/parts';
import { latin } from './latin';

const external = (href: string) => href.startsWith('https:');

/**
 * Where each spark sits over the name in a still frame: across (% of the width), up (em of the name) and size (px of
 * a pixel step). The first 6 are `some`; all 14 are `many`. forge.css drifts them up with motion.
 */
const SPARKS: [number, number, number][] = [
  [8, 0.18, 2],
  [27, 0.42, 1],
  [44, 0.12, 2],
  [63, 0.36, 1],
  [79, 0.2, 2],
  [93, 0.5, 1],
  [3, 0.55, 1],
  [17, 0.3, 1],
  [36, 0.62, 1],
  [52, 0.48, 2],
  [57, 0.08, 1],
  [71, 0.6, 1],
  [86, 0.1, 1],
  [98, 0.28, 2]
];

/**
 * Midnight's hero, for all four hero variants: the name as a sign as wide as the room, under its one light
 * (look.themeOptions.forge.nameplate, spotlight, sparks). The headline, the availability and the buttons sit in
 * the corners around it; the game, when there is one, comes first over the full width.
 */
export default function ForgeHero(props: HeroProps) {
  return <Stage {...props} layout="centered" />;
}
/** The sign across the top of the room; the picture, headline and buttons in the bottom corners. */
export function ForgeStageHero(props: HeroProps) {
  return <Stage {...props} layout="stage" />;
}
/** The name at the bottom of the room; the picture large at the end, the headline and buttons at the start. */
export function ForgeSplitHero(props: HeroProps) {
  return <Stage {...props} layout="split" />;
}
/** The name on one line, cut by the end edge; the headline and buttons above it. */
export function ForgeEditorialHero(props: HeroProps) {
  return <Stage {...props} layout="editorial" />;
}

function Stage({ content, ctx, layout }: HeroProps & { layout: 'stage' | 'centered' | 'split' | 'editorial' }) {
  const { profile, assets, basePath, headingId, strings } = ctx;
  const avatar = content.showAvatar ? profile.avatar : undefined;
  const games = heroGames(content);
  const lines = profile.flipHeadlines?.length ? profile.flipHeadlines : profile.headline ? [profile.headline] : [];
  // Pixel letters are latin only, and splitting other scripts into letters breaks their shapes.
  const pixel = latin(profile.name);
  const [first, second] = content.ctas;

  return (
    <div className="forge-scene forge-hero" data-slot="panel" data-stage={layout} data-pic={avatar ? '' : undefined}>
      {games ? (
        <div className="forge-game">
          <Game content={content} ctx={ctx} />
        </div>
      ) : null}
      <div
        className="forge-room"
        // The longest word's letters: forge.css sizes the name so that word fills the width on one line.
        style={{ ['--len' as string]: Math.max(3, ...profile.name.split(/\s+/).map((word) => [...word].length)) }}
      >
        <h1 id={headingId} className="forge-nameplate" data-script={pixel ? undefined : 'other'}>
          {pixel ? (
            <>
              <span className="sr-only">{profile.name}</span>
              {/* The letters switch on one by one (motion); the real name above is what is read out. */}
              <span className="forge-letters" aria-hidden>
                {profile.name.split(/(\s+)/).map((word, w) =>
                  /^\s+$/.test(word) ? (
                    ' '
                  ) : (
                    <span key={w} className="forge-word">
                      {[...word].map((ch, i) => (
                        <span key={i} style={{ ['--i' as string]: w * 4 + i }}>
                          {ch}
                        </span>
                      ))}
                    </span>
                  )
                )}
              </span>
            </>
          ) : (
            <bdi>{profile.name}</bdi>
          )}
          <span className="forge-sparks" aria-hidden>
            {SPARKS.map(([x, y, s], i) => (
              <span
                key={i}
                className="forge-spark"
                style={{ ['--x' as string]: x, ['--y' as string]: y, ['--s' as string]: s, ['--i' as string]: i }}
              />
            ))}
          </span>
        </h1>
        {avatar ? (
          <div className="pf-avatar forge-avatar">
            <Picture
              image={avatar}
              assets={assets}
              basePath={basePath}
              fallbackAlt={strings.avatarAlt(profile.name)}
              className="size-full rounded-[inherit] object-cover"
              eager
            />
          </div>
        ) : null}
        <div className="forge-intro">
          {lines.length > 1 ? (
            <FlipSentences className="forge-headline">{lines}</FlipSentences>
          ) : lines.length ? (
            <p className="forge-headline" dir="auto">
              {lines[0]}
            </p>
          ) : null}
          {content.showAvailability && profile.availability ? (
            <p className="forge-onair" dir="auto">
              <span className="forge-lamp" aria-hidden />
              {profile.availability}
            </p>
          ) : null}
        </div>
        {first ? (
          <div className="forge-ctas">
            <a
              href={first.href}
              className="pf-btn forge-btn"
              {...(external(first.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            >
              {first.label}
              {external(first.href) ? <span className="sr-only">{strings.section.newTab}</span> : null}
            </a>
            {second ? (
              <a
                href={second.href}
                className="forge-ghost"
                {...(external(second.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                {second.label}
                {external(second.href) ? <span className="sr-only">{strings.section.newTab}</span> : null}
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
