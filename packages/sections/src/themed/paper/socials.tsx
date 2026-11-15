import type { VariantProps } from '@portfolioforge/engine';
import { PaletteSwitch, socialTitle } from '@portfolioforge/themes/classic';
import type { SocialsContent } from '../../socials/schema';
import { PaperPanel, paperWords } from './kit';

/** One "Find me" line in small caps, the links set apart by middle dots; the stocks as a "Printed on" line. */
export default function FindMe({ content, tokens, ctx }: VariantProps<SocialsContent>) {
  const words = paperWords(ctx);
  const names = ctx.strings.shell.socials as Record<string, string>;
  return (
    <PaperPanel className="pp-findme">
      <h2 id={ctx.headingId} className="sr-only">
        {ctx.title}
      </h2>
      {ctx.profile.socials.length ? (
        <div className="pp-label pp-line">
          <span className="pp-kicker">{words.findMe}</span>
          <ul className="pp-dotted">
            {ctx.profile.socials.map((item, i) => (
              <li key={item.href + i}>
                <a
                  href={item.href}
                  title={item.handle}
                  {...(item.kind === 'email' ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                >
                  {names[item.kind] ?? socialTitle(item.kind)}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {/* Own colours have no stock to go back to. */}
      {content.showPalette && typeof tokens.palette === 'string' ? (
        <div className="pp-label pp-line">
          <span className="pp-kicker">{words.printedOn}</span>
          <PaletteSwitch framed={false} />
        </div>
      ) : null}
    </PaperPanel>
  );
}
