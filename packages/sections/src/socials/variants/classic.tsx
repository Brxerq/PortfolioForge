import type { VariantProps } from '@portfolioforge/engine';
import { PaletteSwitch, Panel, PanelContent, socialIcon, socialLabel, Tooltip } from '@portfolioforge/themes/classic';
import type { SocialsContent } from '../schema';

export default function Classic({ content, tokens, ctx }: VariantProps<SocialsContent>) {
  return (
    <Panel>
      <h2 id={ctx.headingId} className="sr-only">
        {ctx.title ?? 'Social links'}
      </h2>
      <PanelContent className="flex flex-wrap items-center justify-between gap-4">
        <ul className="flex flex-wrap gap-2">
          {ctx.profile.socials.map((item, i) => (
            <li key={item.href + i}>
              <Tooltip label={`${socialLabel(ctx.strings.shell, item.kind)} (${item.handle})`}>
                <a
                  href={item.href}
                  target={item.kind === 'email' ? undefined : '_blank'}
                  rel={item.kind === 'email' ? undefined : 'noopener noreferrer'}
                  className="inline-flex size-9 items-center justify-center rounded-full border border-line text-foreground/80 no-underline hover:bg-muted hover:text-foreground"
                  aria-label={socialLabel(ctx.strings.shell, item.kind)}
                >
                  <span className="text-lg">{socialIcon(item.kind)}</span>
                </a>
              </Tooltip>
            </li>
          ))}
        </ul>
        {/* Own colours have no swatch, so a visitor's pick could not come back to them. */}
        {content.showPalette && typeof tokens.palette === 'string' ? (
          <div className="flex flex-col items-end gap-2">
            {/* On a wide desktop the dots live in the theme dock (scoreboard-dock.tsx). */}
            <PaletteSwitch className="[@media(min-width:1536px)_and_(hover:hover)_and_(pointer:fine)]:hidden" />
          </div>
        ) : null}
      </PanelContent>
    </Panel>
  );
}
