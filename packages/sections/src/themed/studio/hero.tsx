import type { CSSProperties } from 'react';
import { ArrowUpRightIcon } from 'lucide-react';
import { Picture } from '@portfolioforge/engine';
import { themeOptionValues } from '@portfolioforge/schema';
import { Strip } from '@portfolioforge/themes/studio-strip';
import type { Words } from '@portfolioforge/themes/words/studio';
import { heroGames } from '../../hero/games/registry';
import { HeroMedia, type HeroProps } from '../../hero/parts';
import { rich } from '../../hero/rich';
import { CvButton } from '../../cv-button';
import { Board, Crop, away, fitChars } from './kit';

/**
 * The poster board: one sheet of the first ink, edge to edge, with crop marks. Its top holds the round picture, the
 * status, the headline, the first bio paragraph and the buttons; its foot the rest of the name small and the first
 * name across the full width. Under it a strip of the headlines and the place. The four arrangements place the same
 * parts (studio.css, `data-hero`).
 */
function Poster({ content, ctx, tokens }: HeroProps, arrangement: string) {
  const { profile, assets, basePath, headingId } = ctx;
  const avatar = content.showAvatar ? profile.avatar : undefined;
  const status = content.showAvailability ? profile.availability : undefined;
  const lede = profile.bio[0];
  const [first = profile.name, ...rest] = profile.name.trim().split(/\s+/);
  const run = Boolean(themeOptionValues(tokens.themeOptions, 'studio').marquee);
  const strip = [...(profile.flipHeadlines?.length ? profile.flipHeadlines : []), profile.location].filter(
    (s): s is string => Boolean(s)
  );
  return (
    <Board className="st-hero" data-hero={arrangement}>
      {content.scene || heroGames(content) ? (
        <div className="st-game">
          <HeroMedia content={content} ctx={ctx} />
        </div>
      ) : null}
      <div className="st-tile st-hero-name" data-tile="1" data-picture={avatar ? '' : undefined}>
        <Crop />
        <div className="st-hero-top">
          {avatar ? (
            <div className="st-avatar-frame st-portrait">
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
          <div className="st-hero-text">
            {status ? (
              <p className="st-status" dir="auto">
                {status}
              </p>
            ) : null}
            {profile.headline ? (
              <p className="st-hero-role" dir="auto">
                {profile.headline}
              </p>
            ) : null}
            {lede ? (
              <p className="st-hero-bio">
                <bdi>{rich(lede, 'font-bold')}</bdi>
              </p>
            ) : null}
            <div className="st-ctas">
              {content.ctas.map((cta, i) => (
                <a key={cta.href + i} href={cta.href} className="pf-btn st-cta" {...away(cta.href)}>
                  {cta.label}
                  <ArrowUpRightIcon aria-hidden className="st-flip-x size-5" />
                </a>
              ))}
              <CvButton ctx={ctx} className="pf-btn st-cta" boxClassName="st-cv" />
            </div>
          </div>
        </div>
        <h1 id={headingId} className="st-name" style={{ '--st-chars': fitChars(first) } as CSSProperties}>
          <bdi className="st-name-big">{first}</bdi>
          {rest.length ? (
            <>
              {' '}
              <bdi className="st-name-rest">{rest.join(' ')}</bdi>
            </>
          ) : null}
        </h1>
      </div>
      {strip.length ? <Strip items={strip} run={run} pause={(ctx.words as Words).pauseMarquee} /> : null}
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
