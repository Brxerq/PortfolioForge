import type { VariantProps } from '@portfolioforge/engine';
import { PaletteSwitch, socialTitle } from '@portfolioforge/themes/classic';
import type { SocialKind } from '@portfolioforge/schema';
import type { SocialsContent } from '../../socials/schema';
import { ext, Head, Screen } from './kit';

/** A handle without its scheme, as a path: `github.com/example`. */
const shown = (href: string, handle: string) =>
  href.startsWith('mailto:') || href.startsWith('tel:')
    ? handle
    : href.replace(/^https:\/\/(www\.)?/i, '').replace(/\/$/, '');

/**
 * The links. With a hero on the page the hero draws them (icons, then the scheme switch, as the author's page does), so
 * this section keeps only its heading for screen readers and terminal.css hides it. Alone: one line per link,
 * `github -> github.com/example`, then the colour schemes.
 */
export default function TerminalSocials({ content, tokens, ctx }: VariantProps<SocialsContent>) {
  if (ctx.sections.some((s) => s.kind === 'hero'))
    return (
      <h2 id={ctx.headingId} className="sr-only term-in-hero">
        {ctx.title}
      </h2>
    );
  // The link's name in the page's language, as the shell's footer names it (classic/strings.ts socialLabel).
  const label = (kind: SocialKind) => (ctx.strings.shell.socials as Record<string, string>)[kind] ?? socialTitle(kind);
  return (
    <Screen>
      <Head ctx={ctx} />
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
          <bdi dir="ltr" className="term-palettes-key" aria-hidden>
            colors
          </bdi>
          <PaletteSwitch framed={false} />
        </div>
      ) : null}
    </Screen>
  );
}
