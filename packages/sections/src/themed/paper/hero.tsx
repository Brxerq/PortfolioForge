import { Fragment } from 'react';
import { Picture } from '@portfolioforge/engine';
import type { Words } from '@portfolioforge/themes/words/paper';
import type { ExperienceContent } from '../../experience/schema';
import { isHttps } from '@portfolioforge/schema/marks';
import { heroGames } from '../../hero/games/registry';
import { HeroMedia, type HeroProps } from '../../hero/parts';
import { marks, rich } from '../../hero/rich';
import type { StatsContent } from '../../stats/schema';
import { CvButton } from '../../cv-button';
import { dropCap } from './kit';

type Cover = 'after' | 'plate' | 'centred' | 'inset';

/** Taglines run on as one deck: as sentences when each ends on a stop, else with a dot between. */
const deckOf = (lines: string[]) =>
  lines.every((line) => /[.!?…。！？]$/u.test(line.trim())) ? lines.join(' ') : lines.join(' · ');

/**
 * The front page under the nameplate (the shell's h1). The story: the headline (the h2), the taglines as an italic
 * deck, the bio in columns with a drop cap, and a notice box with the availability, the email, the buttons and the CV.
 * The rail beside it: the portrait as a greyscale plate with a caption, then the figures of the page's stats section
 * (number, unit, hairline). A game or a scene sits first, across the sheet. The portrait sits after the story (after,
 * the reference), large (plate), small above a centred story (centred) or small before it (inset).
 */
function PaperCover({ content, ctx, cover }: HeroProps & { cover: Cover }) {
  const { profile, headingId } = ctx;
  const avatar = content.showAvatar ? profile.avatar : undefined;
  const headline = profile.headline || profile.name;
  // The reference's headline: the current main job's title at its company; else the person's headline.
  const experience = ctx.sections.find((s) => s.kind === 'experience')?.content as ExperienceContent | undefined;
  // The same job as the experience section's lead story (its first main job), while it is still current.
  const lead = experience?.items.find((item) => !item.side);
  const job = lead?.positions[0] && !lead.positions[0].end ? lead : undefined;
  const title = job
    ? (ctx.words as Words).jobAt
        .split(/(\{role\}|\{company\})/)
        .map((part, i) => (
          <Fragment key={i}>
            {part === '{role}' ? marks(job.positions[0]!.title) : part === '{company}' ? marks(job.company) : part}
          </Fragment>
        ))
    : headline;
  // With the job as the headline, the person's own headline leads the deck (unless it is the job title).
  const lines = job && profile.headline && profile.headline !== job.positions[0]!.title ? [profile.headline] : [];
  const deck = [...lines, ...(profile.flipHeadlines ?? [])].filter(
    (line, i, all) => line.trim() && all.indexOf(line) === i && (job || line !== headline)
  );
  const availability = content.showAvailability ? profile.availability : undefined;
  // The figures as the stats section has them; one without a number is left out, never a 0.
  const stats = ctx.sections.find((s) => s.kind === 'stats')?.content as StatsContent | undefined;
  const figures = (stats?.items ?? []).filter((stat) => stat.number > 0);
  const number = new Intl.NumberFormat(ctx.language);
  const notice = availability || profile.email || content.ctas.length || ctx.cv;
  return (
    <div className="pp-cover-page">
      {content.scene || heroGames(content) ? (
        <div className="pp-puzzle">
          <HeroMedia content={content} ctx={ctx} />
        </div>
      ) : null}
      <div className="pp-front" data-cover={cover} data-rail={avatar || figures.length ? '' : undefined}>
        <header className="pp-front-head">
          <h2 id={headingId} dir="auto" className="pp-headline">
            {title}
          </h2>
          {deck.length ? (
            <p dir="auto" className="pp-deck">
              {deckOf(deck)}
            </p>
          ) : null}
        </header>
        {avatar || figures.length ? (
          <aside className="pp-rail" data-figures={figures.length ? '' : undefined}>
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
                  <figcaption className="pp-label" dir="auto">
                    <bdi>{profile.name}</bdi>
                    {profile.location ? (
                      <>
                        {', '}
                        <bdi>{profile.location}</bdi>
                      </>
                    ) : null}
                  </figcaption>
                )}
              </figure>
            ) : null}
            {figures.length ? (
              <dl className="pp-figures">
                {figures.map((stat, i) => (
                  // The label comes first for a screen reader and sits after the figure on screen.
                  <div key={i}>
                    <dt className="pp-label">{marks(stat.label)}</dt>
                    <dd className="pp-figure">
                      <bdi dir="ltr">
                        {number.format(stat.number)}
                        {stat.suffix}
                      </bdi>
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}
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
