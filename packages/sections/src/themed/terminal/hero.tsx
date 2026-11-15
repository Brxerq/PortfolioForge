import type { CSSProperties } from 'react';
import { Picture } from '@portfolioforge/engine';
import { heroGames } from '../../hero/games/registry';
import { Game, type HeroProps } from '../../hero/parts';
import { Command, Key, Screen, wordsOf } from './kit';
import { Retype } from './retype';
import { banner } from './text';

const external = (href: string) => href.startsWith('https:');

/** The four hero arrangements, one per hero variant: the command that prints it and where the parts go. */
const ARRANGE = {
  // The name as a block banner, the text beside the picture.
  classic: { cmd: 'whoami', banner: true },
  // The banner and everything under it on the centre line, the picture above.
  centered: { cmd: 'figlet', args: '-c', banner: true },
  // A system-info print: the picture on the start side as the logo, the name and its lines beside it.
  split: { cmd: 'neofetch', banner: false },
  // A README: the name as a big `# heading`, the headline as a `> quote`, the picture small beside the heading.
  editorial: { cmd: 'cat', args: 'README.md', banner: false }
} as const;
export type Arrange = keyof typeof ARRANGE;

/**
 * The hero: the name, the headline retyped, `key: value` lines, the picture in two inks and the buttons as
 * `[ label ]`, arranged as `arrange` says. A game comes first, as `$ ./play <game>` and a framed pane over the full
 * width.
 */
export const heroAs = (arrange: Arrange) =>
  function TerminalHero(props: HeroProps) {
    return <Hero {...props} arrange={arrange} />;
  };

function Hero({ content, ctx, arrange }: HeroProps & { arrange: Arrange }) {
  const how = ARRANGE[arrange];
  const { profile, headingId, assets, basePath } = ctx;
  const games = heroGames(content);
  const lines = how.banner ? banner(profile.name) : null;
  const avatar = content.showAvatar ? profile.avatar : undefined;
  const headlines = profile.flipHeadlines?.length ? profile.flipHeadlines : profile.headline ? [profile.headline] : [];
  const w = wordsOf(ctx);
  const facts = [
    profile.location ? ([w.location, profile.location] as const) : null,
    content.showAvailability && profile.availability ? ([w.status, profile.availability] as const) : null
  ].filter((f) => f !== null);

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
      <Command cmd={how.cmd} args={'args' in how ? how.args : undefined} />
      <div className="term-hero-out">
        <div className="term-hero-text">
          <h1 id={headingId} className={lines ? 'sr-only' : 'term-name'}>
            {arrange === 'editorial' ? (
              <span className="term-title-sign" aria-hidden>
                #{' '}
              </span>
            ) : null}
            <bdi>{profile.name}</bdi>
          </h1>
          {arrange === 'split' ? <span className="term-rule" aria-hidden /> : null}
          {lines ? (
            <pre
              className="term-banner"
              aria-hidden
              style={{ '--cols': Math.max(...lines.map((l) => l.length)) } as CSSProperties}
            >
              {lines.join('\n')}
            </pre>
          ) : null}
          {headlines.length ? <Retype lines={headlines} label={profile.headline} /> : null}
          {facts.length ? (
            <ul className="term-facts">
              {facts.map(([key, value]) => (
                <li key={key}>
                  <Key name={key} />
                  {value}
                </li>
              ))}
            </ul>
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
      </div>
    </Screen>
  );
}
