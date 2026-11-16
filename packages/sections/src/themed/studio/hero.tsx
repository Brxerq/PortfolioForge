import type { CSSProperties } from 'react';
import { ArrowUpRightIcon } from 'lucide-react';
import { Picture } from '@portfolioforge/engine';
import { socialIcon, socialTitle } from '@portfolioforge/themes/classic';
import { heroGames } from '../../hero/games/registry';
import { HeroMedia, type HeroProps } from '../../hero/parts';
import { CvButton } from '../../cv-button';
import { Headline } from './headline';
import { Board, away, fitChars } from './kit';

/** The pieces every arrangement places: the name is always the largest thing on the first screen. */
function parts({ content, ctx }: HeroProps) {
  const { profile, assets, basePath, headingId } = ctx;
  const avatar = content.showAvatar ? profile.avatar : undefined;
  const lines = profile.flipHeadlines?.length ? profile.flipHeadlines : [profile.headline];
  return {
    game:
      content.scene || heroGames(content) ? (
        <div className="st-game">
          <HeroMedia content={content} ctx={ctx} />
        </div>
      ) : null,
    name: (
      <h1 id={headingId} className="st-name" style={{ '--st-chars': fitChars(profile.name) } as CSSProperties}>
        <bdi>{profile.name}</bdi>
      </h1>
    ),
    avatar: avatar ? (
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
    ) : null,
    status:
      content.showAvailability && profile.availability ? (
        <p className="st-status" dir="auto">
          <span className="st-dot" aria-hidden />
          {profile.availability}
        </p>
      ) : null,
    headline: <Headline lines={lines} />,
    socials: profile.socials.length ? (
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
    ) : null,
    ctas: (
      <>
        {content.ctas.length ? (
          <div className="st-ctas">
            {content.ctas.map((cta, i) => (
              <a key={cta.href + i} href={cta.href} className="pf-btn st-cta" {...away(cta.href)}>
                {cta.label}
                <ArrowUpRightIcon aria-hidden className="st-flip-x size-5" />
              </a>
            ))}
          </div>
        ) : null}
        <CvButton ctx={ctx} className="pf-btn st-cta" />
      </>
    )
  };
}

/** Monument: the words and the picture in the top of the field, the name across its whole width at the foot. */
function Bento(props: HeroProps) {
  const p = parts(props);
  return (
    <Board className="st-hero" data-hero="monument">
      {p.game}
      <div className="st-hero-top">
        {p.avatar}
        <div className="st-hero-copy">
          {p.status}
          {p.headline}
          {p.ctas}
          {p.socials}
        </div>
      </div>
      {p.name}
    </Board>
  );
}

/** Centred: the name across the middle of the field, everything else stacked under it on the centre line. */
function Centered(props: HeroProps) {
  const p = parts(props);
  return (
    <Board className="st-hero" data-hero="centered">
      {p.game}
      {p.avatar}
      {p.name}
      <div className="st-hero-copy">
        {p.headline}
        {p.status}
        {p.ctas}
        {p.socials}
      </div>
    </Board>
  );
}

/** Split: the picture fills one half of the field; the name, fitted to the other half, sits over the words. */
function Split(props: HeroProps) {
  const p = parts(props);
  return (
    <Board className="st-hero" data-hero="split" data-picture={p.avatar ? '' : undefined}>
      {p.game}
      {p.avatar}
      <div className="st-hero-half">
        {p.name}
        <div className="st-hero-copy">
          {p.headline}
          {p.status}
          {p.ctas}
          {p.socials}
        </div>
      </div>
    </Board>
  );
}

/** Masthead: the name across the top of the field like a poster's title, three columns of details under it. */
function Editorial(props: HeroProps) {
  const p = parts(props);
  return (
    <Board className="st-hero" data-hero="masthead">
      {p.game}
      {p.name}
      <div className="st-hero-cols">
        <div className="st-hero-copy">
          {p.headline}
          {p.ctas}
        </div>
        {p.avatar}
        <div className="st-hero-copy">
          {p.status}
          {p.socials}
        </div>
      </div>
    </Board>
  );
}

export { Bento, Centered, Editorial, Split };
