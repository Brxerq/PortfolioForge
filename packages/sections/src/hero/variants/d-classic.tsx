import { Picture, sceneUrl } from '@portfolioforge/engine';
import { AvatarFx, cn, FlipSentences, LocalTime } from '@portfolioforge/themes/classic';
import { isHttps } from '@portfolioforge/schema/marks';
import { heroGames } from '../games/registry';
import { HeroMedia, type HeroProps } from '../parts';
import { rich } from '../rich';
import { CvButton } from '../../cv-button';

/**
 * The Classic profile header: pixel avatar, name, turning headlines, local time and the bio.
 * The availability line is in the Classic "about" section, so `showAvailability` does nothing here.
 */
export default function Classic({ content, ctx }: HeroProps) {
  const { profile, assets, basePath, headingId } = ctx;
  const avatar = content.showAvatar ? profile.avatar : undefined;
  const upload = avatar && !avatar.asset.startsWith('builtin:') ? assets[avatar.asset] : undefined;
  const alt = ctx.strings.avatarAlt(profile.name);
  const lines = profile.flipHeadlines?.length ? profile.flipHeadlines : [profile.headline];

  return (
    <div className="screen-line-bottom grid grid-cols-[auto_1fr] overflow-y-clip border-x border-line screen-line-bottom-border after:z-[1]">
      {/* The game comes first, over the whole width. */}
      {(content.scene || heroGames(content)) && (
        <div className="col-span-2 p-2 sm:p-4">
          <HeroMedia content={content} ctx={ctx} />
        </div>
      )}

      {/* On wider screens the photo's column runs down beside the name and the bio, with the photo in its middle. */}
      {avatar ? (
        <div className="flex flex-col sm:row-span-2">
          <div
            data-web-cut
            className="screen-line-top shrink-0 border-r border-line sm:flex sm:flex-1 sm:flex-col sm:justify-center"
          >
            <div className="mx-0.5 my-[3px] flex outline-none">
              <div className="pf-avatar relative z-[2] size-[7.5rem] rounded-full min-[24em]:size-32 sm:size-40">
                {/* The key draws the effect again when the picture changes. */}
                <AvatarFx
                  key={avatar.asset}
                  // A scene is a file too: the effect's copy of an inline SVG is an image, which cannot load one.
                  src={upload ? `${basePath}/${upload.path}` : sceneUrl(avatar.asset, basePath)}
                  alt={upload?.alt || alt}
                >
                  <Picture image={avatar} assets={assets} basePath={basePath} fallbackAlt={alt} eager />
                </AvatarFx>
                <div className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-foreground/30 dark:ring-foreground/10" />
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <div className={cn('z-[1] flex min-w-0 flex-col justify-end pt-3.5 sm:justify-start', !avatar && 'col-span-2')}>
        {/* A long name, or a large look.textSize on a phone, breaks rather than runs off the edge. */}
        <div className="flex min-w-0 -translate-x-px items-center gap-2 ps-4">
          <h1
            id={headingId}
            className="min-w-0 -translate-y-px [overflow-wrap:anywhere] text-2xl leading-none font-semibold tracking-tight sm:text-4xl sm:leading-none"
          >
            {profile.name}
          </h1>
        </div>

        <div className="relative">
          <FlipSentences className="h-[3.125rem] border-t border-line py-1 ps-4 sm:h-9">{lines}</FlipSentences>
          {/* The empty right side of the row gets the local time. No room for it on a phone. */}
          {profile.timeZone ? (
            <p className="absolute top-1/2 end-4 hidden -translate-y-1/2 font-mono text-sm text-muted-foreground sm:block">
              <LocalTime timeZone={profile.timeZone} place={profile.location} />
            </p>
          ) : null}
        </div>
      </div>

      {/* Full width under the photo on a phone, beside it from sm up. */}
      <div
        className={cn(
          'col-span-2 grid gap-3 border-t border-line px-4 py-4 text-[0.9375rem] leading-relaxed text-pretty text-muted-foreground',
          avatar && 'sm:col-span-1 sm:col-start-2'
        )}
      >
        {profile.bio.map((paragraph, index) => (
          <p key={index}>
            {/* bdi: a Latin sentence on a right-to-left page keeps its full stop at its end. */}
            <bdi>{rich(paragraph, 'font-medium text-foreground')}</bdi>
          </p>
        ))}
        {content.ctas.length > 0 ? (
          <div className="pf-hero-buttons flex flex-wrap gap-2 pt-1">
            {content.ctas.map((cta, i) => (
              <a
                key={cta.href + i}
                href={cta.href}
                className="pf-btn prism prism-sheen inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm text-foreground no-underline"
                {...(isHttps(cta.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                {cta.label}
              </a>
            ))}
          </div>
        ) : null}
        <CvButton
          ctx={ctx}
          className="pf-btn prism prism-sheen inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm text-foreground no-underline"
        />
      </div>
    </div>
  );
}
