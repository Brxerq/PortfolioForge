import { Picture } from '@portfolioforge/engine';
import { heroGames } from '../../hero/games/registry';
import { Game, type HeroProps } from '../../hero/parts';
import { rich } from '../../hero/rich';
import { paperWords } from './kit';

type Cover = 'after' | 'plate' | 'centred' | 'inset';

/**
 * The cover: the headline as a large italic standfirst with the availability as a kicker and the buttons as
 * underlined links, with a captioned portrait: beside it (after), as a full-width plate above it, centred above it, or
 * inset small like a column's mug shot. The name is the masthead's (the shell's h1). A game sits
 * first, as the puzzle page. The bio is the about section's editor's letter; without one it stays here.
 */
function PaperCover({ content, ctx, cover }: HeroProps & { cover: Cover }) {
  const { profile, headingId } = ctx;
  const words = paperWords(ctx);
  const avatar = content.showAvatar ? profile.avatar : undefined;
  const bio = ctx.sections.some((s) => s.kind === 'about') ? [] : profile.bio;
  return (
    <div className="pp-cover-page">
      {heroGames(content) ? (
        <div className="pp-puzzle">
          <p className="pp-kicker">{words.puzzle}</p>
          <Game content={content} ctx={ctx} />
        </div>
      ) : null}
      <div className="pp-cover" data-cover={cover} data-portrait={avatar ? '' : undefined}>
        <div className="pp-cover-text">
          {content.showAvailability && profile.availability ? (
            <p className="pp-kicker">
              <bdi>{profile.availability}</bdi>
            </p>
          ) : null}
          <p id={headingId} dir="auto" className="pp-standfirst">
            {profile.headline || profile.name}
          </p>
          {bio.length ? (
            <div className="pp-cols pp-cover-bio">
              {bio.map((paragraph, i) => (
                <p key={i} dir="auto">
                  {rich(paragraph)}
                </p>
              ))}
            </div>
          ) : null}
          {content.ctas.length ? (
            <div className="pp-ctas">
              {content.ctas.map((cta, i) => (
                <a
                  key={cta.href + i}
                  href={cta.href}
                  className="pf-btn"
                  {...(cta.href.startsWith('https:') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  {cta.label}
                  <span className="pp-arrow" aria-hidden>
                    →
                  </span>
                </a>
              ))}
            </div>
          ) : null}
        </div>
        {avatar ? (
          <figure className="pp-portrait">
            <div className="pf-avatar">
              <Picture
                image={avatar}
                assets={ctx.assets}
                basePath={ctx.basePath}
                fallbackAlt={ctx.strings.avatarAlt(profile.name)}
                eager
              />
            </div>
            <figcaption className="pp-label">{[profile.name, profile.location].filter(Boolean).join(', ')}</figcaption>
          </figure>
        ) : null}
      </div>
    </div>
  );
}

const at = (cover: Cover) =>
  function Cover(props: HeroProps) {
    return <PaperCover {...props} cover={cover} />;
  };

export const CoverAfter = at('after');
export const CoverPlate = at('plate');
export const CoverCentred = at('centred');
export const CoverInset = at('inset');
