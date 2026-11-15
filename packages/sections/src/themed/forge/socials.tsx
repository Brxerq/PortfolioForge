import type { VariantProps } from '@portfolioforge/engine';
import { PaletteSwitch, socialIcon, socialTitle } from '@portfolioforge/themes/classic';
import type { SocialsContent } from '../../socials/schema';

/** The links as one row of raised chips, each its mark and the service's name; the palette switch at the row's end. */
export default function ForgeSocials({ content, tokens, ctx }: VariantProps<SocialsContent>) {
  return (
    <div className="forge-scene forge-socials" data-slot="panel">
      <h2 id={ctx.headingId} className="sr-only">
        {ctx.title}
      </h2>
      <div className="forge-links-row">
        <ul className="forge-links">
          {ctx.profile.socials.map((item, i) => (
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
                {item.kind === 'email' ? null : <span className="sr-only">{ctx.strings.section.newTab}</span>}
              </a>
            </li>
          ))}
        </ul>
        {/* Own colours have no switch: a visitor's pick could not come back to them. */}
        {content.showPalette && typeof tokens.palette === 'string' ? (
          <PaletteSwitch className="forge-lamps" framed={false} />
        ) : null}
      </div>
    </div>
  );
}
