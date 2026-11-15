import type { CSSProperties } from 'react';
import { ArrowUpRightIcon } from 'lucide-react';
import { Picture } from '@portfolioforge/engine';
import { FlipSentences, socialIcon, socialTitle } from '@portfolioforge/themes/classic';
import { heroGames } from '../../hero/games/registry';
import { Game, type HeroProps } from '../../hero/parts';
import { Board, tones } from './kit';

const external = (href: string) => (href.startsWith('https:') ? { target: '_blank', rel: 'noopener noreferrer' } : {});

/** The pieces every arrangement places in its own tiles. */
function parts({ content, tokens, ctx }: HeroProps) {
  const { profile, assets, basePath, headingId } = ctx;
  const tone = tones(tokens);
  const avatar = content.showAvatar ? profile.avatar : undefined;
  const lines = profile.flipHeadlines?.length ? profile.flipHeadlines : [profile.headline];
  return {
    tone,
    game: heroGames(content) ? (
      <div data-tile="f" className="st-game">
        <Game content={content} ctx={ctx} />
      </div>
    ) : null,
    name: (
      <h1 id={headingId} className="st-name">
        {profile.name}
      </h1>
    ),
    avatar: avatar ? (
      <div className="pf-avatar st-avatar">
        <Picture
          image={avatar}
          assets={assets}
          basePath={basePath}
          fallbackAlt={ctx.strings.avatarAlt(profile.name)}
          eager
        />
      </div>
    ) : null,
    status:
      content.showAvailability && profile.availability ? (
        <p className="st-status">
          <span className="st-dot" aria-hidden />
          {profile.availability}
        </p>
      ) : null,
    headline: <FlipSentences className="st-headline">{lines}</FlipSentences>,
    socials: (className: string) =>
      profile.socials.length ? (
        <ul className={className}>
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
      ) : null,
    ctas: content.ctas.map((cta, i) => (
      <a key={cta.href + i} href={cta.href} className="pf-btn st-cta" {...external(cta.href)}>
        {cta.label}
        <ArrowUpRightIcon aria-hidden className="st-flip-x size-6" />
      </a>
    )),
    hasCtas: content.ctas.length > 0
  };
}

/** Bento: the poster name tile, the photo, a status sticker, the social buttons, the headline, one tile per button. */
function Bento(props: HeroProps) {
  const p = parts(props);
  return (
    <Board className="st-hero" data-hero="bento">
      {p.game}
      <div data-tile="l" data-tone={p.tone(0)} className="st-name-tile">
        {p.name}
      </div>
      {p.avatar ? (
        <div data-tile="t" className="st-avatar-tile">
          {p.avatar}
        </div>
      ) : null}
      {p.status ? (
        <div data-tile="s" className="st-status-tile">
          {p.status}
        </div>
      ) : null}
      {p.socials('st-icon-grid') ? <div data-tile="m">{p.socials('st-icon-grid')}</div> : null}
      <div data-tile={p.hasCtas ? 'w' : 'f'} className="st-headline-tile" style={{ '--st-rows': 1 } as CSSProperties}>
        {p.headline}
      </div>
      {p.ctas.map((cta, i) => (
        <div key={i} data-tile="s" data-tone={p.tone(i + 2)} className="st-fill">
          {cta}
        </div>
      ))}
    </Board>
  );
}

/** Centred: one poster tile, everything stacked down its middle. */
function Centered(props: HeroProps) {
  const p = parts(props);
  return (
    <Board className="st-hero" data-hero="centered">
      {p.game}
      <div data-tile="f" data-tone={p.tone(0)} className="st-poster st-center">
        {p.avatar ? <div className="st-avatar-tile st-avatar-badge">{p.avatar}</div> : null}
        {p.name}
        {p.headline}
        {p.status}
        {p.hasCtas ? <div className="st-cta-row">{p.ctas}</div> : null}
        {p.socials('st-icon-row')}
      </div>
    </Board>
  );
}

/** Split: the words in one half, the photo filling the other, the social buttons in a strip under both. */
function Split(props: HeroProps) {
  const p = parts(props);
  return (
    <Board className="st-hero" data-hero="split">
      {p.game}
      <div data-tile={p.avatar ? 'l' : 'f'} data-tone={p.tone(0)} className="st-poster">
        {p.status}
        {p.name}
        {p.headline}
        {p.hasCtas ? <div className="st-cta-row">{p.ctas}</div> : null}
      </div>
      {p.avatar ? (
        <div data-tile="l" className="st-avatar-tile">
          {p.avatar}
        </div>
      ) : null}
      {p.socials('st-icon-row') ? (
        <div data-tile="f" className="st-strip">
          {p.socials('st-icon-row')}
        </div>
      ) : null}
    </Board>
  );
}

/** Editorial: a masthead of the name over the full board, then the headline, the photo and the details. */
function Editorial(props: HeroProps) {
  const p = parts(props);
  return (
    <Board className="st-hero" data-hero="editorial">
      {p.game}
      <div data-tile="f" className="st-masthead">
        {p.name}
      </div>
      <div data-tile="w" data-tone={p.tone(1)} className="st-headline-tile">
        {p.headline}
      </div>
      {p.avatar ? (
        <div data-tile="m" className="st-avatar-tile">
          {p.avatar}
        </div>
      ) : null}
      {p.status || p.socials('st-icon-row') ? (
        <div data-tile="m" className="st-fill">
          {p.status}
          {p.socials('st-icon-row')}
        </div>
      ) : null}
      {p.hasCtas ? (
        <div data-tile="f" className="st-cta-row">
          {p.ctas}
        </div>
      ) : null}
    </Board>
  );
}

export { Bento, Centered, Editorial, Split };
