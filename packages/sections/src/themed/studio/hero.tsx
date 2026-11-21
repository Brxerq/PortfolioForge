import type { CSSProperties } from 'react';
import { ArrowUpRightIcon } from 'lucide-react';
import { Picture } from '@portfolioforge/engine';
import { themeOptionValues } from '@portfolioforge/schema';
import { socialIcon, socialTitle } from '@portfolioforge/themes/classic';
import { Strip } from '@portfolioforge/themes/studio-strip';
import type { Words } from '@portfolioforge/themes/words/studio';
import { heroGames } from '../../hero/games/registry';
import { HeroMedia, type HeroProps } from '../../hero/parts';
import { rich } from '../../hero/rich';
import { CvButton } from '../../cv-button';
import { Board, away, fitChars, inkCount } from './kit';

/**
 * The poster board: the name huge on the first ink with the headline and the bio, the picture on its own tile with
 * the availability as a round sticker, the buttons on the ink, and the headlines in a strip under it. The four
 * arrangements place the same tiles (studio.css, `data-hero`).
 */
function Poster({ content, ctx, tokens }: HeroProps, arrangement: string) {
  const { profile, assets, basePath, headingId } = ctx;
  const avatar = content.showAvatar ? profile.avatar : undefined;
  const status = content.showAvailability ? profile.availability : undefined;
  // A short status is a round sticker on the picture; a long one is a line on the buttons' tile.
  const sticker = avatar && status && [...status].length <= 40 ? status : undefined;
  const lede = profile.bio[0];
  const label = [profile.headline, profile.location].filter(Boolean).join(' · ');
  const run = Boolean(themeOptionValues(tokens.themeOptions, 'studio').marquee);
  return (
    <Board className="st-hero" data-hero={arrangement}>
      {content.scene || heroGames(content) ? (
        <div className="st-game">
          <HeroMedia content={content} ctx={ctx} />
        </div>
      ) : null}
      <div className="st-poster" data-picture={avatar ? '' : undefined}>
        <div className="st-tile st-hero-name" data-tile="1">
          {label ? (
            <p className="st-label" dir="auto">
              {label}
            </p>
          ) : null}
          <h1 id={headingId} className="st-name" style={{ '--st-chars': fitChars(profile.name) } as CSSProperties}>
            <bdi>{profile.name}</bdi>
          </h1>
          {lede ? (
            <p className="st-hero-bio">
              <bdi>{rich(lede, 'font-bold')}</bdi>
            </p>
          ) : null}
        </div>
        {avatar ? (
          <div className="st-tile st-hero-pic" data-tile={String(inkCount(tokens.themeOptions))}>
            <div className="st-avatar-frame">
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
            {sticker ? (
              <p className="st-sticker" dir="auto">
                {sticker}
              </p>
            ) : null}
          </div>
        ) : null}
        <div className="st-tile st-hero-cta" data-tile="ink">
          {status && !sticker ? (
            <p className="st-label" dir="auto">
              {status}
            </p>
          ) : null}
          {content.ctas.map((cta, i) => (
            <a key={cta.href + i} href={cta.href} className="pf-btn st-cta" {...away(cta.href)}>
              {cta.label}
              <ArrowUpRightIcon aria-hidden className="st-flip-x size-5" />
            </a>
          ))}
          <CvButton ctx={ctx} className="pf-btn st-cta" boxClassName="st-cv" />
          {profile.socials.length ? (
            <ul className="st-socials">
              {profile.socials.slice(0, 6).map((s, i) => (
                <li key={s.href + i}>
                  <a
                    href={s.href}
                    aria-label={`${socialTitle(s.kind)} (${s.handle})`}
                    className="st-social-icon"
                    {...(s.kind === 'email' ? {} : away(s.href))}
                  >
                    {socialIcon(s.kind)}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
      {profile.flipHeadlines && profile.flipHeadlines.length > 1 ? (
        <Strip items={profile.flipHeadlines} run={run} pause={(ctx.words as Words).pauseMarquee} />
      ) : null}
    </Board>
  );
}

/** Poster board: the name beside the picture and the buttons. */
const Bento = (props: HeroProps) => Poster(props, 'board');
/** Centred: the name across the top, centred, the picture and the buttons under it. */
const Centered = (props: HeroProps) => Poster(props, 'centered');
/** Split: the picture first, the name and the buttons beside it. */
const Split = (props: HeroProps) => Poster(props, 'split');
/** Masthead: the name across the top like a poster's title, the buttons and the picture in one row under it. */
const Editorial = (props: HeroProps) => Poster(props, 'masthead');

export { Bento, Centered, Editorial, Split };
