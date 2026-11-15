import type { VariantProps } from '@portfolioforge/engine';
import { PaletteSwitch, socialTitle } from '@portfolioforge/themes/classic';
import type { SocialKind } from '@portfolioforge/schema';
import type { SocialsContent } from '../../socials/schema';
import { Command, ext, Head, Screen } from './kit';

/** A handle without its scheme, as a path: `github.com/example`. */
const shown = (href: string, handle: string) =>
  href.startsWith('mailto:') || href.startsWith('tel:')
    ? handle
    : href.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '');

/** `$ ls ~/links`: one line per link, `github -> github.com/example`; then `$ theme --list` with the colour schemes. */
export default function TerminalSocials({ content, tokens, ctx }: VariantProps<SocialsContent>) {
  // The link's name in the page's language, as the shell's footer names it (classic/strings.ts socialLabel).
  const label = (kind: SocialKind) => (ctx.strings.shell.socials as Record<string, string>)[kind] ?? socialTitle(kind);
  return (
    <Screen>
      <Head ctx={ctx} cmd="ls" args="~/links" quiet />
      <ul className="term-out term-links">
        {ctx.profile.socials.map((item, i) => (
          <li key={item.href + i}>
            <a href={item.href} {...ext(item.href)} aria-label={`${label(item.kind)}: ${item.handle}`}>
              <bdi dir="ltr" className="term-link-kind">
                {item.kind}
              </bdi>
              <span className="term-dim" aria-hidden>
                {' -> '}
              </span>
              <bdi dir="ltr">{shown(item.href, item.handle)}</bdi>
            </a>
          </li>
        ))}
      </ul>
      {/* Own colours have no scheme to pick: a visitor's pick could never come back to them. */}
      {content.showPalette && typeof tokens.palette === 'string' ? (
        <div className="term-palettes">
          <Command cmd="theme" args="--list" />
          <PaletteSwitch framed={false} />
        </div>
      ) : null}
    </Screen>
  );
}
