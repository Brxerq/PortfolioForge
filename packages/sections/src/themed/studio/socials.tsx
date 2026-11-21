import type { VariantProps } from '@portfolioforge/engine';
import { socialIcon, socialTitle } from '@portfolioforge/themes/classic';
import { isHttps } from '@portfolioforge/schema/marks';
import type { SocialsContent } from '../../socials/schema';
import { Board, away, titleOf } from './kit';

/** The links as a row of large words: the network's name over the handle, its icon beside it. */
export default function StudioSocials({ ctx }: VariantProps<SocialsContent>) {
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
                {s.kind !== 'email' && isHttps(s.href) ? (
                  <span className="sr-only">{ctx.strings.section.newTab}</span>
                ) : null}
              </a>
            </li>
          ))}
        </ul>
        {/* Studio's palette switch sits in its top bar, so showPalette adds no second one here. */}
      </Board>
    </>
  );
}
