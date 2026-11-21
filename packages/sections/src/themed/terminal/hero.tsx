import { Picture, type SectionContext } from '@portfolioforge/engine';
import { PaletteSwitch, socialIcon, socialTitle } from '@portfolioforge/themes/classic';
import type { SocialKind } from '@portfolioforge/schema';
import { isHttps } from '@portfolioforge/schema/marks';
import { marks, rich } from '../../hero/rich';
import { CvButton } from '../../cv-button';
import { heroGames } from '../../hero/games/registry';
import { HeroMedia, type HeroProps } from '../../hero/parts';
import { Command, Key, Screen, wordsOf } from './kit';
import { Retype } from './retype';

const external = (href: string) => isHttps(href);

/** At most this many skills in the hero's cloud. */
const TAGS = 24;

/**
 * What the hero borrows from the page's other sections (read only, narrowed by hand: a layout never imports another
 * kind's code): the current job, the skills, and whether a socials section shows the links and the scheme switch.
 */
function fromPage(ctx: SectionContext) {
  const of = (kind: string) =>
    ctx.sections.find((s) => s.kind === kind)?.content as Record<string, unknown> | undefined;
  type Job = { company: string; side?: boolean; positions: { title: string; end?: string }[] };
  const jobs = (of('experience')?.items ?? []) as Job[];
  const job = jobs.find((j) => !j.side && j.positions[0] && !j.positions[0].end);
  const skills = ((of('skills')?.items ?? []) as { name: string }[]).slice(0, TAGS).map((s) => s.name);
  const socials = of('socials');
  return {
    job: job ? { company: job.company, title: job.positions[0]!.title } : undefined,
    skills,
    links: socials !== undefined,
    palette: socials?.showPalette === true
  };
}

/** The four hero arrangements, one per hero variant: the command that prints it and where the parts go. */
const ARRANGE = {
  // The portrait on the start side, the name and its lines beside it (the default).
  classic: { cmd: 'whoami' },
  // Everything on the centre line, the portrait above.
  centered: { cmd: 'finger', args: '-l' },
  // The name and its lines first, the portrait on the end side.
  split: { cmd: 'neofetch' },
  // A README: the name larger, the portrait small beside it.
  editorial: { cmd: 'cat', args: 'README.md' }
} as const;
export type Arrange = keyof typeof ARRANGE;

/**
 * The hero, as the author's page opens: the portrait in two inks, `~ whoami`, the name with the cursor, the headline
 * retyped, the first bio paragraph, the current job and the location as `▸` lines, the skills as coloured chips, the
 * link icons, the buttons and the scheme switch; the availability as a stamp. A game comes first, as `$ ./play <game>` and a framed pane
 * over the full width.
 */
export const heroAs = (arrange: Arrange) =>
  function TerminalHero(props: HeroProps) {
    return <Hero {...props} arrange={arrange} />;
  };

function Hero({ content, ctx, tokens, arrange }: HeroProps & { arrange: Arrange }) {
  const how = ARRANGE[arrange];
  const { profile, headingId, assets, basePath } = ctx;
  const games = heroGames(content);
  const avatar = content.showAvatar ? profile.avatar : undefined;
  const headlines = profile.flipHeadlines?.length ? profile.flipHeadlines : profile.headline ? [profile.headline] : [];
  const w = wordsOf(ctx);
  const stamp = content.showAvailability ? profile.availability : undefined;
  const page = fromPage(ctx);
  // The link's name in the page's language, as the shell's footer names it.
  const label = (kind: SocialKind) => (ctx.strings.shell.socials as Record<string, string>)[kind] ?? socialTitle(kind);

  return (
    <Screen className="term-hero" data-arrange={arrange}>
      {content.scene || games ? (
        <div className="term-play">
          <Command cmd={content.scene ? './view' : './play'} args={content.scene ? undefined : games?.first} />
          <div className="term-pane">
            <HeroMedia content={content} ctx={ctx} />
          </div>
        </div>
      ) : null}
      <div className="term-hero-out">
        {avatar ? (
          <div className="pf-avatar term-avatar">
            <Picture
              image={avatar}
              assets={assets}
              basePath={basePath}
              fallbackAlt={ctx.strings.avatarAlt(profile.name)}
              className="term-avatar-img"
              eager
            />
            <span className="term-ink-a" aria-hidden />
            <span className="term-ink-b" aria-hidden />
          </div>
        ) : null}
        <div className="term-hero-text">
          <Command sign="~" cmd={how.cmd} args={'args' in how ? how.args : undefined} />
          <h1 id={headingId} className="term-name">
            <bdi>{profile.name}</bdi>
            <span className="term-cursor" aria-hidden />
          </h1>
          {headlines.length ? <Retype lines={headlines} label={profile.headline} /> : null}
          {profile.bio[0] ? (
            <p className="term-bio" dir="auto">
              {rich(profile.bio[0])}
            </p>
          ) : null}
          {page.job ? (
            <p className="term-facts">
              <span className="term-arrow" aria-hidden>
                ▸{' '}
              </span>
              <bdi>{marks(page.job.title)}</bdi> <span className="sr-only">{ctx.strings.section.at}</span>
              {/* One isolated run, so "@Company" stays together on a right to left page. */}
              <bdi className="term-nowrap">
                <span aria-hidden>@</span>
                <strong>{marks(page.job.company)}</strong>
              </bdi>
            </p>
          ) : null}
          {profile.location ? (
            <p className="term-facts">
              <span className="term-arrow" aria-hidden>
                ▸{' '}
              </span>
              <Key name={w.location} />
              <strong>{profile.location}</strong>
            </p>
          ) : null}
          {page.skills.length ? (
            <ul className="term-tags term-hero-tags" aria-label={w.skills}>
              {page.skills.map((name, j) => (
                <li key={j} data-slot="tag">
                  <bdi>{name}</bdi>
                </li>
              ))}
            </ul>
          ) : null}
          {page.links && profile.socials.length ? (
            <ul className="term-icons">
              {profile.socials.map((sc, i) => (
                <li key={sc.href + i}>
                  <a href={sc.href} {...(external(sc.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    {socialIcon(sc.kind)}
                    <span className="sr-only">
                      {label(sc.kind)}: {sc.handle}
                      {external(sc.href) ? ctx.strings.section.newTab : null}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
          {content.ctas.length ? (
            <div className="term-ctas">
              {content.ctas.map((cta, i) => (
                <a
                  key={cta.href + i}
                  href={cta.href}
                  className="pf-btn"
                  {...(external(cta.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  {cta.label}
                </a>
              ))}
            </div>
          ) : null}
          <CvButton ctx={ctx} className="pf-btn" />
          {/* Own colours have no scheme to pick: a visitor's pick could never come back to them. */}
          {page.palette && typeof tokens.palette === 'string' ? (
            <div className="term-palettes">
              <bdi dir="ltr" className="term-palettes-key" aria-hidden>
                colors
              </bdi>
              <PaletteSwitch framed={false} />
            </div>
          ) : null}
        </div>
        {stamp ? (
          <p className="term-stamp">
            <span className="sr-only">{w.status}: </span>
            <span className="term-stamp-in">{stamp}</span>
          </p>
        ) : null}
      </div>
    </Screen>
  );
}
