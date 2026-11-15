import { Picture } from '@portfolioforge/engine';
import { FlipSentences } from '@portfolioforge/themes/classic';
import { heroGames } from '../../hero/games/registry';
import { Game, type HeroProps } from '../../hero/parts';
import { latin } from './latin';

const external = (href: string) => href.startsWith('https:');

/**
 * Midnight's hero, for all four hero variants: a full-viewport scene under the strongest cone. The game first, as an
 * arcade cabinet (a lit marquee, a bezel round the strip, the bar as its control deck, on a plinth); then the avatar
 * in a ring of light, the name as an oversized nameplate (look.themeOptions.forge.nameplate), the headline, an
 * "on air" lamp with the availability, a lit plinth button and a ghost link.
 */
export default function ForgeHero(props: HeroProps) {
  return <Stage {...props} layout="centered" />;
}
/** The name at the start side, the avatar, the lamp and the buttons in the end column (forge.css, data-stage). */
export function ForgeSplitHero(props: HeroProps) {
  return <Stage {...props} layout="split" />;
}
/** An oversized name over the column's start edge; the avatar, headline and buttons in a row under a lit rule. */
export function ForgeEditorialHero(props: HeroProps) {
  return <Stage {...props} layout="editorial" />;
}

function Stage({ content, ctx, layout }: HeroProps & { layout: 'centered' | 'split' | 'editorial' }) {
  const { profile, assets, basePath, headingId, strings } = ctx;
  const avatar = content.showAvatar ? profile.avatar : undefined;
  const games = heroGames(content);
  const lines = profile.flipHeadlines?.length ? profile.flipHeadlines : profile.headline ? [profile.headline] : [];
  // Pixel letters are latin only, and splitting other scripts into letters breaks their shapes.
  const pixel = latin(profile.name);
  const [first, second] = content.ctas;

  return (
    <div className="forge-scene forge-hero" data-slot="panel" data-stage={layout}>
      {games ? (
        <div className="forge-cabinet forge-col">
          {games.ids.length < 2 ? (
            <p className="forge-marquee" aria-hidden>
              {strings.game.games[games.first].label}
            </p>
          ) : null}
          <Game content={content} ctx={ctx} />
        </div>
      ) : null}
      <div className="forge-hero-body forge-col">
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
        <h1
          id={headingId}
          className="forge-nameplate"
          data-script={pixel ? undefined : 'other'}
          // The longest word's letters: forge.css keeps it on one line.
          style={{ ['--len' as string]: Math.max(6, ...profile.name.split(/\s+/).map((word) => [...word].length)) }}
        >
          {pixel ? (
            <>
              <span className="sr-only">{profile.name}</span>
              {/* The letters light one by one (lively motion); the real name above is what is read out. */}
              <span className="forge-letters" aria-hidden>
                {[...profile.name].map((ch, i) => (
                  <span key={i} style={{ ['--i' as string]: i }}>
                    {ch}
                  </span>
                ))}
              </span>
            </>
          ) : (
            profile.name
          )}
        </h1>
        {lines.length > 1 ? (
          <FlipSentences className="forge-headline">{lines}</FlipSentences>
        ) : lines.length ? (
          <p className="forge-headline">{lines[0]}</p>
        ) : null}
        {content.showAvailability && profile.availability ? (
          <p className="forge-onair">
            <span className="forge-lamp" aria-hidden />
            {profile.availability}
          </p>
        ) : null}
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
