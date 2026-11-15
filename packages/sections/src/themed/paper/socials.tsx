import type { VariantProps } from '@portfolioforge/engine';
import { socialTitle } from '@portfolioforge/themes/classic';
import type { SocialsContent } from '../../socials/schema';
import { PaperPanel } from './kit';

/** One row of the links as plain words. The stock (palette) switch is in the top bar, so it is not repeated here. */
export default function FindMe({ ctx }: VariantProps<SocialsContent>) {
  const names = ctx.strings.shell.socials as Record<string, string>;
  return (
    <PaperPanel className="pp-findme">
      <h2 id={ctx.headingId} className="sr-only">
        {ctx.title}
      </h2>
      {ctx.profile.socials.length ? (
        <div className="pp-label pp-line">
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
    </PaperPanel>
  );
}
