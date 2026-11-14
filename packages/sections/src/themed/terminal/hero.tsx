import type { CSSProperties } from 'react';
import { Picture } from '@portfolioforge/engine';
import { heroGames } from '../../hero/games/registry';
import { Game, type HeroProps } from '../../hero/parts';
import { Command, Key, Screen, wordsOf } from './kit';
import { Retype } from './retype';
import { banner } from './text';

const external = (href: string) => href.startsWith('https:');

/**
 * `$ whoami`: the name as a block banner, the headline retyped, `key: value` lines, the picture in two inks and the
 * buttons as `[ label ]`. A game comes first, as `$ ./play <game>` and a framed pane over the full width.
 * One layout for all four hero variants: a terminal prints one way.
 */
export default function TerminalHero({ content, ctx }: HeroProps) {
  const { profile, headingId, assets, basePath } = ctx;
  const games = heroGames(content);
  const lines = banner(profile.name);
  const avatar = content.showAvatar ? profile.avatar : undefined;
  const headlines = profile.flipHeadlines?.length ? profile.flipHeadlines : profile.headline ? [profile.headline] : [];
  const w = wordsOf(ctx);
  const facts = [
    profile.location ? ([w.location, profile.location] as const) : null,
    content.showAvailability && profile.availability ? ([w.status, profile.availability] as const) : null
  ].filter((f) => f !== null);

  return (
    <Screen className="term-hero">
      {games ? (
        <div className="term-play">
          <Command cmd="./play" args={games.first} />
          <div className="term-pane">
            <Game content={content} ctx={ctx} />
          </div>
        </div>
      ) : null}
      <Command cmd="whoami" />
      <div className="term-hero-out">
        <div className="term-hero-text">
          <h1 id={headingId} className={lines ? 'sr-only' : 'term-name'}>
            {profile.name}
          </h1>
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
