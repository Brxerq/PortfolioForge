import { ArrowUpRightIcon } from 'lucide-react';
import { Picture } from '@portfolioforge/engine';
import { FlipSentences, socialIcon, socialTitle } from '@portfolioforge/themes/classic';
import { heroGames } from '../../hero/games/registry';
import { Game, type HeroProps } from '../../hero/parts';
import { Board, tones } from './kit';

const external = (href: string) => (href.startsWith('https:') ? { target: '_blank', rel: 'noopener noreferrer' } : {});

/**
 * The hero as a bento cluster: the game strip first, then the poster name tile, the headline, a status sticker,
 * the photo, the social buttons and one tile per button. All four hero variants draw it.
 */
export default function StudioHero({ content, tokens, ctx }: HeroProps) {
  const { profile, assets, basePath, headingId } = ctx;
  const tone = tones(tokens);
  const avatar = content.showAvatar ? profile.avatar : undefined;
  const lines = profile.flipHeadlines?.length ? profile.flipHeadlines : [profile.headline];
  return (
    <Board className="st-hero">
      {heroGames(content) ? (
        <div data-tile="f" className="st-game">
          <Game content={content} ctx={ctx} />
        </div>
      ) : null}
      <div data-tile="l" data-tone={tone(0)} className="st-name-tile">
        <h1 id={headingId} className="st-name">
          {profile.name}
        </h1>
      </div>
      {avatar ? (
        <div data-tile="t" className="st-avatar-tile">
          <div className="pf-avatar st-avatar">
            <Picture
              image={avatar}
              assets={assets}
              basePath={basePath}
              fallbackAlt={ctx.strings.avatarAlt(profile.name)}
              eager
            />
          </div>
        </div>
      ) : null}
      {content.showAvailability && profile.availability ? (
        <div data-tile="s" className="st-status-tile">
          <p className="st-status">
            <span className="st-dot" aria-hidden />
            {profile.availability}
          </p>
        </div>
      ) : null}
      {profile.socials.length ? (
        <div data-tile="m">
          <ul className="st-icon-grid">
            {profile.socials.slice(0, 6).map((s, i) => (
              <li key={s.href + i}>
                <a
                  href={s.href}
                  aria-label={`${socialTitle(s.kind)} (${s.handle})`}
                  data-tone={tone(i + 1)}
                  className="st-icon"
                  {...(s.kind === 'email' ? {} : external(s.href))}
                >
                  {socialIcon(s.kind)}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <div data-tile="w" className="st-headline-tile">
        <FlipSentences className="st-headline">{lines}</FlipSentences>
      </div>
      {content.ctas.map((cta, i) => (
        <div key={cta.href + i} data-tile="s" data-tone={tone(i + 2)} className="st-fill">
          <a href={cta.href} className="pf-btn st-cta" {...external(cta.href)}>
            {cta.label}
            <ArrowUpRightIcon aria-hidden className="st-flip-x size-6" />
          </a>
        </div>
      ))}
    </Board>
  );
}
