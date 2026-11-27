import type { VariantProps } from '@portfolioforge/engine';
import type { AboutContent } from '../../about/schema';
import { marks, rich } from '../../hero/rich';
import { dropCap, PaperPanel } from './kit';

/**
 * The editor's letter: the bio set in the column grid with a drop cap, the about lines as margin notes on the
 * end side, and the place, email and availability as an italic sign-off,
 * each said once on the page.
 */
export default function Letter({ content, ctx }: VariantProps<AboutContent>) {
  const { profile } = ctx;
  // The availability is said once: here only when no hero says it. The place here hides the top line's (paper.css).
  const heroSaysIt = ctx.sections.some(
    (s) => s.kind === 'hero' && (s.content as { showAvailability?: boolean }).showAvailability
  );
  // The bio is the hero's lead story (hero.tsx): here only when the page has no hero.
  const bio = ctx.sections.some((s) => s.kind === 'hero') ? [] : profile.bio;
  const signOff = [
    content.showLocation && profile.location ? (
      <span key="l" className="pp-signoff-place">
        {profile.location}
      </span>
    ) : null,
    content.showEmail && profile.email ? (
      <a key="e" href={`mailto:${profile.email}`}>
        {profile.email}
      </a>
    ) : null,
    content.showAvailability && profile.availability && !heroSaysIt ? <span key="a">{profile.availability}</span> : null
  ].filter(Boolean);
  return (
    <PaperPanel className="pp-letter">
      <h2 id={ctx.headingId} className="sr-only">
        {ctx.title}
      </h2>
      <div className="pp-spread">
        <div>
          {bio.length ? (
            <div className="pp-cols">
              {bio.map((paragraph, i) => (
                <p key={i} dir="auto" className={dropCap(paragraph, i)}>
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
                {marks(item.text)}
                {item.at ? (
                  <>
                    {' '}
                    <span aria-hidden="true">@</span>
                    <span className="sr-only">{ctx.strings.section.at}</span>{' '}
                    {item.at.href ? (
                      <a href={item.at.href}>
                        <bdi>{marks(item.at.label)}</bdi>
                      </a>
                    ) : (
                      <bdi>{marks(item.at.label)}</bdi>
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
