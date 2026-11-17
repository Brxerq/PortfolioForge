import type { VariantProps } from '@portfolioforge/engine';
import type { AboutContent } from '../../about/schema';
import { marks, rich } from '../../hero/rich';
import { ext, Head, Key, Screen, wordsOf } from './kit';

/** `$ cat about.md`: the bio as plain text, the lines as `> text @ place`, then `key: value` lines. */
export default function TerminalAbout({ content, ctx }: VariantProps<AboutContent>) {
  const { profile } = ctx;
  const w = wordsOf(ctx);
  const facts = [
    content.showLocation && profile.location ? ([w.location, profile.location] as const) : null,
    content.showAvailability && profile.availability ? ([w.status, profile.availability] as const) : null
  ].filter((f) => f !== null);
  return (
    <Screen>
      <Head ctx={ctx} />
      {profile.bio.length ? (
        <div data-slot="panel" className="term-out term-block term-box">
          {profile.bio.map((paragraph, i) => (
            <p key={i} dir="auto">
              {rich(paragraph)}
            </p>
          ))}
        </div>
      ) : null}
      {content.items.length || facts.length || (content.showEmail && profile.email) ? (
        <ul className="term-out term-lines">
          {content.items.map((item, index) => (
            <li key={index} data-pf-item={index} className="term-node rail-nodes">
              {/* The line keeps the page's side for its mark; its own text runs in its own direction. */}
              <bdi>{marks(item.text)}</bdi>
              {item.at ? (
                <>
                  {' '}
                  <span className="term-dim" aria-hidden>
                    @
                  </span>
                  <span className="sr-only">{ctx.strings.section.at}</span>
                  {item.at.href ? (
                    <a href={item.at.href} {...ext(item.at.href)}>
                      {marks(item.at.label)}
                    </a>
                  ) : (
                    marks(item.at.label)
                  )}
                </>
              ) : null}
            </li>
          ))}
          {facts.map(([key, value]) => (
            <li key={key}>
              <Key name={key} />
              {value}
            </li>
          ))}
          {content.showEmail && profile.email ? (
            <li>
              <Key name={w.email} />
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </li>
          ) : null}
        </ul>
      ) : null}
    </Screen>
  );
}
