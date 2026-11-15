import { Picture } from '@portfolioforge/engine';
import { heroGames } from '../../hero/games/registry';
import { Game, type HeroProps } from '../../hero/parts';
import { Command, Key, Screen, wordsOf } from './kit';
import { Retype } from './retype';

const external = (href: string) => href.startsWith('https:');

/** The four hero arrangements, one per hero variant: the command that prints it and where the parts go. */
const ARRANGE = {
  // The portrait on the start side, the name and its lines beside it (the default).
  classic: { cmd: 'whoami' },
  // Everything on the centre line, the portrait above.
  centered: { cmd: 'finger', args: '-l' },
  // The name and its lines first, the portrait on the end side.
  split: { cmd: 'neofetch' },
  // A README: the name larger, the portrait small beside it.
  editorial: { cmd: 'cat', args: 'README.md' }
} as const;
export type Arrange = keyof typeof ARRANGE;

/**
 * The hero: the portrait in two inks, `~ whoami`, the name with the cursor, the headline retyped, the location as a
 * `▸` line and the buttons; the availability as a stamp. A game comes first, as `$ ./play <game>` and a framed pane
 * over the full width.
 */
export const heroAs = (arrange: Arrange) =>
  function TerminalHero(props: HeroProps) {
    return <Hero {...props} arrange={arrange} />;
  };

function Hero({ content, ctx, arrange }: HeroProps & { arrange: Arrange }) {
  const how = ARRANGE[arrange];
  const { profile, headingId, assets, basePath } = ctx;
  const games = heroGames(content);
  const avatar = content.showAvatar ? profile.avatar : undefined;
  const headlines = profile.flipHeadlines?.length ? profile.flipHeadlines : profile.headline ? [profile.headline] : [];
  const w = wordsOf(ctx);
  const stamp = content.showAvailability ? profile.availability : undefined;

  return (
    <Screen className="term-hero" data-arrange={arrange}>
      {games ? (
        <div className="term-play">
          <Command cmd="./play" args={games.first} />
          <div className="term-pane">
            <Game content={content} ctx={ctx} />
          </div>
        </div>
      ) : null}
      <div className="term-hero-out">
        {avatar ? (
          <div className="pf-avatar term-avatar">
            <Picture
              image={avatar}
              assets={assets}
              basePath={basePath}
              fallbackAlt={ctx.strings.avatarAlt(profile.name)}
              className="term-avatar-img"
              eager
            />
            <span className="term-ink-a" aria-hidden />
            <span className="term-ink-b" aria-hidden />
          </div>
        ) : null}
        <div className="term-hero-text">
          <Command sign="~" cmd={how.cmd} args={'args' in how ? how.args : undefined} />
          <h1 id={headingId} className="term-name">
            <bdi>{profile.name}</bdi>
            <span className="term-cursor" aria-hidden />
          </h1>
          {headlines.length ? <Retype lines={headlines} label={profile.headline} /> : null}
          {profile.location ? (
            <p className="term-facts">
              <span className="term-arrow" aria-hidden>
                ▸{' '}
              </span>
              <Key name={w.location} />
              <strong>{profile.location}</strong>
            </p>
          ) : null}
          {content.ctas.length ? (
            <div className="term-ctas">
              {content.ctas.map((cta, i) => (
                <a
                  key={cta.href + i}
                  href={cta.href}
                  className="pf-btn"
                  {...(external(cta.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  {cta.label}
                </a>
              ))}
            </div>
          ) : null}
        </div>
        {stamp ? (
          <p className="term-stamp">
            <span className="sr-only">{w.status}: </span>
            <span className="term-stamp-in">{stamp}</span>
          </p>
        ) : null}
      </div>
    </Screen>
  );
}
