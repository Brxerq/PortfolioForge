import type { VariantProps } from '@portfolioforge/engine';
import { PaletteSwitch, socialIcon, socialTitle } from '@portfolioforge/themes/classic';
import type { SocialsContent } from '../../socials/schema';

/** Big icons standing on one long plinth, each lit from above on hover, the handle under it; palette lamps at the end. */
export default function ForgeSocials({ content, tokens, ctx }: VariantProps<SocialsContent>) {
  return (
    <div className="forge-scene forge-socials" data-slot="panel">
      <h2 id={ctx.headingId} className="sr-only">
        {ctx.title}
      </h2>
      <div className="forge-col forge-socials-row">
        <ul className="forge-plinth forge-shelf">
          {ctx.profile.socials.map((item, i) => (
            <li key={item.href + i}>
              <a
                href={item.href}
                target={item.kind === 'email' ? undefined : '_blank'}
                rel={item.kind === 'email' ? undefined : 'noopener noreferrer'}
                className="forge-social"
              >
                {socialIcon(item.kind)}
                <span className="forge-label">
                  <span className="sr-only">{socialTitle(item.kind)}: </span>
                  {item.handle}
                </span>
              </a>
            </li>
          ))}
        </ul>
        {/* Own colours have no lamp: a visitor's pick could not come back to them. */}
        {content.showPalette && typeof tokens.palette === 'string' ? (
          <PaletteSwitch className="forge-lamps" framed={false} />
        ) : null}
      </div>
    </div>
  );
}
