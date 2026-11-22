import { Picture } from '@portfolioforge/engine';
import { FlipSentences, socialIcon, socialTitle } from '@portfolioforge/themes/classic';
import { isHttps } from '@portfolioforge/schema/marks';
import { rich } from '../../hero/rich';
import { CvButton } from '../../cv-button';
import { heroGames } from '../../hero/games/registry';
import { HeroMedia, type HeroProps } from '../../hero/parts';
import { latin } from './latin';

const external = (href: string) => isHttps(href);
/** A word's width in the pixel face's (upper-case) letters: W and M are wide, I narrow; never under its letter count. */
const letters = (word: string) =>
  Math.max(
    [...word].length,
    [...word].reduce((n, ch) => n + (/[Ww]/.test(ch) ? 1.45 : /[Mm]/.test(ch) ? 1.3 : /[Ii]/.test(ch) ? 0.5 : 1), 0)
  );

/**
 * Where each spark sits over the name in a still frame: across (% of the width), up (em of the name) and size (px of
 * a pixel step). The first 6 are `some`; all 14 are `many`. forge.css drifts them up with motion.
 */
const SPARKS: [number, number, number][] = [
  [8, 0.18, 2],
  [27, 0.42, 1],
  [44, 0.12, 2],
  [63, 0.36, 1],
  [79, 0.2, 2],
  [93, 0.5, 1],
  [3, 0.55, 1],
  [17, 0.3, 1],
  [36, 0.62, 1],
  [52, 0.48, 2],
  [57, 0.08, 1],
  [71, 0.6, 1],
  [86, 0.1, 1],
  [98, 0.28, 2]
];

/**
 * Midnight's hero, for all four hero variants: a nameplate, not a poster. The picture as a raised tile, the
 * availability as a lit status line, the name in pixels (look.themeOptions.forge.nameplate, sparks) under the one
 * light (spotlight), the headline and the raised buttons under it. The game, when there is one, comes first.
 */
export default function ForgeHero(props: HeroProps) {
  return <Stage {...props} layout="centered" />;
}
/** The nameplate row: the picture tile, the status and the name beside it; the headline and buttons under them. */
export function ForgeStageHero(props: HeroProps) {
  return <Stage {...props} layout="stage" />;
}
/** The words at the start, the picture large at the end. */
export function ForgeSplitHero(props: HeroProps) {
  return <Stage {...props} layout="split" />;
}
/** The name as a lit sign across the column, the rest under it. */
export function ForgeEditorialHero(props: HeroProps) {
  return <Stage {...props} layout="editorial" />;
}

function Stage({ content, ctx, layout }: HeroProps & { layout: 'stage' | 'centered' | 'split' | 'editorial' }) {
  const { profile, assets, basePath, headingId, strings } = ctx;
  const avatar = content.showAvatar ? profile.avatar : undefined;
  const games = heroGames(content);
  const lines = profile.flipHeadlines?.length ? profile.flipHeadlines : profile.headline ? [profile.headline] : [];
  // Pixel letters are latin only, and splitting other scripts into letters breaks their shapes.
  const pixel = latin(profile.name);
  const [first, second] = content.ctas;
  // The socials ride in the buttons' row; forge.css hides the socials section then, so the chips show once.
  // A button that already mails makes the email chip a second copy of it.
  const mails = content.ctas.some((c) => c.href.startsWith('mailto:'));
  const socials = (ctx.sections.some((x) => x.kind === 'socials') ? profile.socials : []).filter(
    (item) => !(mails && item.kind === 'email')
  );

  return (
    <div className="forge-scene forge-hero" data-slot="panel" data-stage={layout} data-pic={avatar ? '' : undefined}>
      {content.scene || games ? (
        <div className="forge-game">
          <HeroMedia content={content} ctx={ctx} />
        </div>
      ) : null}
      <div
        className="forge-room"
        // The longest word's letters: forge.css sizes the name so that word fills the width on one line.
        style={{ ['--len' as string]: Math.max(3, ...profile.name.split(/\s+/).map(letters)) }}
      >
        <h1 id={headingId} className="forge-nameplate" data-script={pixel ? undefined : 'other'}>
          {pixel ? (
            <>
              <span className="sr-only">{profile.name}</span>
              {/* The letters switch on one by one (motion); the real name above is what is read out. */}
              <span className="forge-letters" aria-hidden>
                {profile.name.split(/(\s+)/).map((word, w) =>
                  /^\s+$/.test(word) ? (
                    ' '
                  ) : (
                    <span key={w} className="forge-word">
                      {[...word].map((ch, i) => (
                        <span key={i} style={{ ['--i' as string]: w * 4 + i }}>
                          {ch}
                        </span>
                      ))}
                    </span>
                  )
                )}
              </span>
            </>
          ) : (
            <bdi>{profile.name}</bdi>
          )}
          <span className="forge-sparks" aria-hidden>
            {SPARKS.map(([x, y, s], i) => (
              <span
                key={i}
                className="forge-spark"
                style={{ ['--x' as string]: x, ['--y' as string]: y, ['--s' as string]: s, ['--i' as string]: i }}
              />
            ))}
          </span>
        </h1>
        {content.showAvailability && profile.availability ? (
          <p className="forge-onair" dir="auto">
            <span className="forge-lamp" aria-hidden />
            {profile.availability}
          </p>
        ) : null}
        {avatar ? (
          <div className="pf-avatar forge-avatar">
            <Picture
              image={avatar}
              assets={assets}
              basePath={basePath}
              fallbackAlt={strings.avatarAlt(profile.name)}
              className="size-full rounded-[inherit] object-cover"
              eager
            />
          </div>
        ) : null}
        {lines.length > 1 ? (
          <FlipSentences className="forge-headline">{lines}</FlipSentences>
        ) : lines.length ? (
          <p className="forge-headline" dir="auto">
            {lines[0]}
          </p>
        ) : null}
        {profile.bio.length ? (
          <div className="forge-bio forge-lead">
            {profile.bio.map((paragraph, i) => (
              <p key={i} dir="auto">
                {rich(paragraph, 'font-semibold')}
              </p>
            ))}
          </div>
        ) : null}
        {first || socials.length ? (
          <div className="forge-ctas">
            {first ? (
              <a
                href={first.href}
                className="pf-btn forge-btn"
                {...(external(first.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                {first.label}
                {external(first.href) ? <span className="sr-only">{strings.section.newTab}</span> : null}
              </a>
            ) : null}
            {second ? (
              <a
                href={second.href}
                className="forge-ghost"
                {...(external(second.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                {second.label}
                {external(second.href) ? <span className="sr-only">{strings.section.newTab}</span> : null}
              </a>
            ) : null}
            {socials.length ? (
              <ul className="forge-links">
                {socials.map((item, i) => (
                  <li key={item.href + i}>
                    <a
                      href={item.href}
                      target={item.kind === 'email' ? undefined : '_blank'}
                      rel={item.kind === 'email' ? undefined : 'noopener noreferrer'}
                    >
                      {socialIcon(item.kind)}
                      <span>
                        {socialTitle(item.kind)}
                        <span className="sr-only">
                          : <bdi>{item.handle}</bdi>
                        </span>
                      </span>
                      {item.kind === 'email' ? null : <span className="sr-only">{strings.section.newTab}</span>}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
        <CvButton ctx={ctx} className="pf-btn forge-btn" />
      </div>
    </div>
  );
}
