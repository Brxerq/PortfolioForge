import type { VariantProps } from '@portfolioforge/engine';
import { PaletteSwitch, socialIcon, socialTitle } from '@portfolioforge/themes/classic';
import type { SocialsContent } from '../../socials/schema';
import { Board, away, titleOf } from './kit';

/** The links as a row of large words: the network's name over the handle, its icon beside it. */
export default function StudioSocials({ content, tokens, ctx }: VariantProps<SocialsContent>) {
  return (
    <>
      <h2 id={ctx.headingId} className="sr-only">
        {titleOf(ctx, 'socials')}
      </h2>
      <Board className="st-links-band">
        <ul className="st-link-row" role="list">
          {ctx.profile.socials.map((s, i) => (
            <li key={s.href + i}>
              <a href={s.href} {...(s.kind === 'email' ? {} : away(s.href))} className="st-big-link">
                {socialIcon(s.kind)}
                <span className="st-big-link-name">{socialTitle(s.kind)}</span>
                <span className="st-meta">
                  <bdi>{s.handle}</bdi>
                </span>
                {s.kind !== 'email' && s.href.startsWith('https://') ? (
                  <span className="sr-only">{ctx.strings.section.newTab}</span>
                ) : null}
              </a>
            </li>
          ))}
        </ul>
        {/* Own colours have no swatch, so a visitor's pick could not come back to them. */}
        {content.showPalette && typeof tokens.palette === 'string' ? (
          <div className="st-after">
            <PaletteSwitch framed={false} />
          </div>
        ) : null}
      </Board>
    </>
  );
}
