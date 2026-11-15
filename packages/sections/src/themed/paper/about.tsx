import type { VariantProps } from '@portfolioforge/engine';
import type { AboutContent } from '../../about/schema';
import { rich } from '../../hero/rich';
import { PaperPanel } from './kit';

/**
 * The editor's letter: the bio set in the column grid with a drop cap, the about lines as margin notes on the
 * end side, and the place, email and availability as an italic sign-off.
 */
export default function Letter({ content, ctx }: VariantProps<AboutContent>) {
  const { profile } = ctx;
  const signOff = [
    content.showLocation && profile.location ? <span key="l">{profile.location}</span> : null,
    content.showEmail && profile.email ? (
      <a key="e" href={`mailto:${profile.email}`}>
        {profile.email}
      </a>
    ) : null,
    content.showAvailability && profile.availability ? <span key="a">{profile.availability}</span> : null
  ].filter(Boolean);
  return (
    <PaperPanel className="pp-letter">
      <h2 id={ctx.headingId} className="sr-only">
        {ctx.title}
      </h2>
      <div className="pp-spread">
        <div>
          {profile.bio.length ? (
            <div className="pp-cols">
              {profile.bio.map((paragraph, i) => (
                <p key={i} dir="auto" className={i === 0 ? 'pp-drop' : undefined}>
                  {rich(paragraph)}
                </p>
              ))}
            </div>
          ) : null}
          {signOff.length ? (
            <p className="pp-signoff">
              {signOff.map((part, i) => (
                <span key={i}>
                  {i ? ' · ' : '— '}
                  {part}
                </span>
              ))}
            </p>
          ) : null}
        </div>
        {content.items.length ? (
          <aside className="pp-margin" aria-label={ctx.title ?? ctx.strings.sections.about}>
            {content.items.map((item, index) => (
              <p key={index} data-pf-item={index} dir="auto" className="pp-note">
                {item.text}
                {item.at ? (
                  <>
                    {' '}
                    <span aria-label={ctx.strings.section.at}>@</span>{' '}
                    {item.at.href ? (
                      <a href={item.at.href}>
                        <bdi>{item.at.label}</bdi>
                      </a>
                    ) : (
                      <bdi>{item.at.label}</bdi>
                    )}
                  </>
                ) : null}
              </p>
            ))}
          </aside>
        ) : null}
      </div>
    </PaperPanel>
  );
}
