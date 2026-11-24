import { Picture } from '@portfolioforge/engine';
import { isHttps } from '@portfolioforge/schema/marks';
import { heroGames } from '../../hero/games/registry';
import { HeroMedia, type HeroProps } from '../../hero/parts';
import { rich } from '../../hero/rich';
import { CvButton } from '../../cv-button';
import { dropCap } from './kit';

type Cover = 'after' | 'plate' | 'centred' | 'inset';

/** Taglines run on as one deck: as sentences when each ends on a stop, else with a dot between. */
const deckOf = (lines: string[]) =>
  lines.every((line) => /[.!?…。！？]$/u.test(line.trim())) ? lines.join(' ') : lines.join(' · ');

/**
 * The front page under the nameplate (the shell's h1). The story: the headline (the h2), the taglines as an italic
 * deck, the bio in columns with a drop cap, and a notice box with the availability, the email, the buttons and the CV.
 * The rail beside it: the portrait as a greyscale plate with the name as its caption. The figures are in the stats
 * section only. A game or a scene sits first, across the sheet. The portrait sits after the story (after,
 * the reference), large (plate), small above a centred story (centred) or small before it (inset).
 */
function PaperCover({ content, ctx, cover }: HeroProps & { cover: Cover }) {
  const { profile, headingId } = ctx;
  const avatar = content.showAvatar ? profile.avatar : undefined;
  const headline = profile.headline || profile.name;
  const deck = (profile.flipHeadlines ?? []).filter((line) => line.trim() && line !== headline);
  const availability = content.showAvailability ? profile.availability : undefined;
  const notice = availability || profile.email || content.ctas.length || ctx.cv;
  return (
    <div className="pp-cover-page">
      {content.scene || heroGames(content) ? (
        <div className="pp-puzzle">
          <HeroMedia content={content} ctx={ctx} />
        </div>
      ) : null}
      <div className="pp-front" data-cover={cover} data-rail={avatar ? '' : undefined}>
        <header className="pp-front-head">
          <h2 id={headingId} dir="auto" className="pp-headline">
            {headline}
          </h2>
          {deck.length ? (
            <p dir="auto" className="pp-deck">
              {deckOf(deck)}
            </p>
          ) : null}
        </header>
        {avatar ? (
          <aside className="pp-rail">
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
              {cover === 'inset' ? null : (
                <figcaption className="pp-label" dir="auto">
                  <bdi>{profile.name}</bdi>
                </figcaption>
              )}
            </figure>
          </aside>
        ) : null}
        <div className="pp-front-body">
          {profile.bio.length ? (
            <div className="pp-cols pp-cover-bio">
              {profile.bio.map((paragraph, i) => (
                <p key={i} dir="auto" className={dropCap(paragraph, i)}>
                  {rich(paragraph)}
                </p>
              ))}
            </div>
          ) : null}
          {notice ? (
            <div className="pp-notice">
              {availability ? (
                <p className="pp-availability">
                  <b>
                    <bdi>{availability}</bdi>
                  </b>
                </p>
              ) : null}
              {profile.email ? (
                <p>
                  <a href={`mailto:${profile.email}`} className="pp-notice-email">
                    {profile.email}
                  </a>
                </p>
              ) : null}
              {content.ctas.length || ctx.cv ? (
                <div className="pp-actions">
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
                  <CvButton ctx={ctx} className="pf-btn" boxClassName="pp-cv" />
                </div>
              ) : null}
            </div>
          ) : null}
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
