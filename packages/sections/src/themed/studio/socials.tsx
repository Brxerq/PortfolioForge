import type { VariantProps } from '@portfolioforge/engine';
import { PaletteSwitch, socialIcon, socialTitle } from '@portfolioforge/themes/classic';
import type { SocialsContent } from '../../socials/schema';
import { Board, tones, titleOf } from './kit';

/** A row of square icon tiles, each its own colour, the handle under the icon. */
export default function StudioSocials({ content, tokens, ctx }: VariantProps<SocialsContent>) {
  const tone = tones(tokens);
  return (
    <>
      <h2 id={ctx.headingId} className="sr-only">
        {titleOf(ctx, 'socials')}
      </h2>
      <Board>
        {ctx.profile.socials.map((s, i) => (
          <div key={s.href + i} data-tile="s" data-tone={tone(i)} className="st-social">
            <a
              href={s.href}
              target={s.kind === 'email' ? undefined : '_blank'}
              rel={s.kind === 'email' ? undefined : 'noopener noreferrer'}
              className="st-cover-link st-icon"
              aria-label={`${socialTitle(s.kind)} (${s.handle})`}
            >
              {socialIcon(s.kind)}
            </a>
            <p className="st-small" aria-hidden>
              <bdi>{s.handle}</bdi>
            </p>
          </div>
        ))}
        {/* Own colours have no swatch, so a visitor's pick could not come back to them. */}
        {content.showPalette && typeof tokens.palette === 'string' ? (
          <div data-tile="s" className="st-status-tile">
            <PaletteSwitch framed={false} />
          </div>
        ) : null}
      </Board>
    </>
  );
}
