import { Picture } from '@portfolioforge/engine';
import { isHttps } from '@portfolioforge/schema/marks';
import { heroGames } from '../../hero/games/registry';
import { HeroMedia, type HeroProps } from '../../hero/parts';
import { rich } from '../../hero/rich';
import { CvButton } from '../../cv-button';
import { dropCap } from './kit';

type Cover = 'after' | 'plate' | 'centred' | 'inset';
/** The longest first bio paragraph set large as the lead, in characters. */
const LEAD_MAX = 160;

/**
 * The front page under the nameplate (the shell's h1): a dateline of the headlines, then the lead story. The bio's
 * first paragraph is the lead (when short), the second the standfirst, the rest the body in columns with a drop cap; the buttons
 * are underlined words. The portrait is a captioned plate on the end side (after), a large one (plate), small above
 * a centred story (centred) or a small mark before it (inset). A game or scene sits first, across the sheet.
 */
function PaperCover({ content, ctx, cover }: HeroProps & { cover: Cover }) {
  const { profile, headingId } = ctx;
  const avatar = content.showAvatar ? profile.avatar : undefined;
  // A long first paragraph would not read as a lead: then the headline leads and the whole bio is the body.
  const short = (profile.bio[0]?.length ?? 0) <= LEAD_MAX;
  const lead = short ? profile.bio[0] : undefined;
  const standfirst = short ? profile.bio[1] : undefined;
  const body = short ? profile.bio.slice(2) : profile.bio;
  const lines = profile.flipHeadlines?.length ? profile.flipHeadlines : profile.headline ? [profile.headline] : [];
  // Without a bio the headline is the lead: the dateline then shows only other headlines.
  const dateline = lead ? lines : lines.filter((line) => line !== profile.headline);
  const availability = content.showAvailability ? profile.availability : undefined;
  return (
    <div className="pp-cover-page">
      {content.scene || heroGames(content) ? (
        <div className="pp-puzzle">
          <HeroMedia content={content} ctx={ctx} />
        </div>
      ) : null}
      {dateline.length || availability ? (
        <div className="pp-dateline">
          {dateline.map((line, i) => (
            <p key={i} dir="auto">
              {line}
            </p>
          ))}
          {availability ? (
            <p className="pp-availability">
              <bdi>{availability}</bdi>
            </p>
          ) : null}
        </div>
      ) : null}
      <div className="pp-cover" data-cover={cover} data-portrait={avatar ? '' : undefined}>
        <div className="pp-cover-text">
          {/* A bio lead keeps the ink of the text: its ==words== wear the section's accent. A headline names the hero. */}
          <p id={headingId} dir="auto" className={lead ? 'pp-lead' : 'pp-lead pp-standfirst'}>
            {lead ? rich(lead) : profile.headline || profile.name}
          </p>
          {standfirst ? (
            <p dir="auto" className="pp-dek">
              {rich(standfirst)}
            </p>
          ) : null}
          {body.length ? (
            <div className="pp-cols pp-cover-bio">
              {body.map((paragraph, i) => (
                <p key={i} dir="auto" className={dropCap(paragraph, i)}>
                  {rich(paragraph)}
                </p>
              ))}
            </div>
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
            {cover === 'inset' ? null : (
              <figcaption className="pp-caption" dir="auto">
                <bdi>{profile.name}</bdi>
                {profile.headline ? (
                  <>
                    {' · '}
                    <bdi>{profile.headline}</bdi>
                  </>
                ) : null}
              </figcaption>
            )}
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
