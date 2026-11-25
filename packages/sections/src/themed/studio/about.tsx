import { Fragment, type ReactNode } from 'react';
import type { VariantProps } from '@portfolioforge/engine';
import { themeOptionValues } from '@portfolioforge/schema';
import { plain } from '@portfolioforge/schema/marks';
import { Strip } from '@portfolioforge/themes/studio-strip';
import type { Words } from '@portfolioforge/themes/words/studio';
import { marks, rich } from '../../hero/rich';
import type { AboutContent } from '../../about/schema';
import { Board, titleOf } from './kit';

/**
 * The bio as one large statement and plain text, then what the person does (the about lines) as a running strip on
 * the ink, as the hero's roles. The hero shows the first paragraph, the place and the availability, so they are not
 * said again here (the first paragraph is, when the page has no hero).
 */
export default function StudioAbout({ content, ctx, tokens }: VariantProps<AboutContent>) {
  const { profile } = ctx;
  const hero = ctx.sections.some((s) => s.kind === 'hero');
  // With nothing else to show, the section says the first paragraph again rather than stand empty.
  const skip = hero && (profile.bio.length > 1 || content.items.length > 0);
  const [lede, ...rest] = skip ? profile.bio.slice(1) : profile.bio;
  const line = (item: AboutContent['items'][number], draw: (s: string) => ReactNode) =>
    item.at ? [draw(item.text), ' @ ', draw(item.at.label)] : [draw(item.text)];
  return (
    <>
      <h2 id={ctx.headingId} className="sr-only">
        {titleOf(ctx, 'about')}
      </h2>
      {lede ? (
        <Board className="st-about">
          <div className="st-bio st-rise">
            <p className="st-lede" dir="auto">
              {rich(lede, 'font-bold')}
            </p>
            {rest.map((p, i) => (
              <p key={i} dir="auto">
                {rich(p, 'font-semibold')}
              </p>
            ))}
          </div>
        </Board>
      ) : null}
      {content.items.length ? (
        <Strip
          className="st-about-strip"
          items={content.items.map((item) => line(item, plain).join(''))}
          drawn={content.items.map((item) => line(item, marks).map((part, i) => <Fragment key={i}>{part}</Fragment>))}
          run={Boolean(themeOptionValues(tokens.themeOptions, 'studio').marquee)}
          pause={(ctx.words as Words).pauseMarquee}
          labelledBy={ctx.headingId}
          item
        />
      ) : null}
    </>
  );
}
