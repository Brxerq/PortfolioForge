import { Picture, SCENE_WEATHER, type VariantProps } from '@portfolioforge/engine';
import { isHttps } from '@portfolioforge/schema/marks';
import type { HeroContent } from './schema';
import { HeroGames } from './games/frame';
import { heroGames } from './games/registry';
import { SceneMotion } from './scene-motion';

export type HeroProps = VariantProps<HeroContent>;

const external = (href: string) => isHttps(href);

export function Avatar({ content, ctx, className }: HeroProps & { className: string }) {
  const { avatar, name } = ctx.profile;
  if (!content.showAvatar || !avatar) return null;
  return (
    <Picture
      image={avatar}
      assets={ctx.assets}
      basePath={ctx.basePath}
      fallbackAlt={ctx.strings.avatarAlt(name)}
      className={className}
      eager
    />
  );
}

export function Status({ content, ctx }: HeroProps) {
  const { availability } = ctx.profile;
  if (!content.showAvailability || !availability) return null;
  return (
    <p className="pf-hero-status">
      <span className="pf-hero-dot" aria-hidden="true" />
      {availability}
    </p>
  );
}

/** The first button is the primary one. `asLinks` draws plain arrow links instead of buttons. */
export function Ctas({ content, asLinks }: HeroProps & { asLinks?: boolean }) {
  if (!content.ctas.length) return null;
  return (
    <div className="pf-hero-ctas">
      {content.ctas.map((cta, i) => (
        <a
          key={cta.href + i}
          href={cta.href}
          className={asLinks ? 'pf-hero-link' : 'pf-button'}
          data-primary={!asLinks && i === 0 ? '' : undefined}
          {...(external(cta.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {cta.label}
          {asLinks && <span aria-hidden="true"> →</span>}
        </a>
      ))}
    </div>
  );
}

/** A still scene or the saved games: first in the hero, full width. */
export function HeroMedia({ content, ctx }: Pick<HeroProps, 'content' | 'ctx'>) {
  if (content.scene)
    return (
      <div className="pf-hero-scene">
        <Picture image={content.scene} assets={ctx.assets} basePath={ctx.basePath} fallbackAlt="" eager />
        {SCENE_WEATHER[content.scene.asset.replace(/^builtin:/, '')] && (
          <SceneMotion
            key={content.scene.asset}
            weather={SCENE_WEATHER[content.scene.asset.replace(/^builtin:/, '')]!}
            pause={ctx.strings.game.pause}
            resume={ctx.strings.game.resume}
          />
        )}
      </div>
    );
  const pick = heroGames(content);
  // The key starts again when the owner changes the list, so the tab shown is the one they put first.
  return pick ? (
    <HeroGames
      key={`${pick.first}:${pick.ids.join()}`}
      ids={pick.ids}
      first={pick.first}
      name={ctx.profile.name}
      t={ctx.strings.game}
    />
  ) : null;
}
