import { Picture } from '@portfolioforge/engine';
import { isHttps } from '@portfolioforge/schema/marks';
import { heroGames } from '../../hero/games/registry';
import { HeroMedia, type HeroProps } from '../../hero/parts';
import { rich } from '../../hero/rich';
import { CvButton } from '../../cv-button';
import { dropCap } from './kit';

type Cover = 'after' | 'plate' | 'centred' | 'inset';

/**
 * The cover, under the name (the shell's h1): the headline as one large statement with the buttons under it, and
 * the portrait in the margin column (after), large on the end side (plate), small and centred above a centred
 * statement (centred), or a small mark before the statement (inset). A game sits first, across the sheet. The bio
 * is the about section's; without one it stays here, in the column grid.
 */
function PaperCover({ content, ctx, cover }: HeroProps & { cover: Cover }) {
  const { profile, headingId } = ctx;
  const avatar = content.showAvatar ? profile.avatar : undefined;
  const bio = ctx.sections.some((s) => s.kind === 'about') ? [] : profile.bio;
  return (
    <div className="pp-cover-page">
      {content.scene || heroGames(content) ? (
        <div className="pp-puzzle">
          <HeroMedia content={content} ctx={ctx} />
        </div>
      ) : null}
      <div className="pp-cover" data-cover={cover} data-portrait={avatar ? '' : undefined}>
        {avatar ? (
          <div className="pp-portrait">
            <div className="pf-avatar">
              <Picture
                image={avatar}
                assets={ctx.assets}
                basePath={ctx.basePath}
                fallbackAlt={ctx.strings.avatarAlt(profile.name)}
                eager
              />
            </div>
          </div>
        ) : null}
        <div className="pp-cover-text">
          <p id={headingId} dir="auto" className="pp-standfirst">
            {profile.headline || profile.name}
          </p>
          {content.showAvailability && profile.availability ? (
            <p className="pp-availability">
              <bdi>{profile.availability}</bdi>
            </p>
          ) : null}
          {bio.length ? (
            <div className="pp-cols pp-cover-bio">
              {bio.map((paragraph, i) => (
                <p key={i} dir="auto" className={dropCap(paragraph, i)}>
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
                  {...(isHttps(cta.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  {cta.label}
                  {isHttps(cta.href) ? <span className="sr-only">{ctx.strings.section.newTab}</span> : null}
                  <span className="pp-arrow" aria-hidden>
                    →
                  </span>
                </a>
              ))}
            </div>
          ) : null}
          <CvButton ctx={ctx} className="pf-btn" />
        </div>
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
