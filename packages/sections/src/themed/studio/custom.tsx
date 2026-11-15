import { Picture, type VariantProps } from '@portfolioforge/engine';
import { rich } from '../../hero/rich';
import type { CustomContent } from '../../custom/schema';
import { Board, away, titleOf } from './tier2-board';

/** One large text tile with its buttons, and the picture as a tall tile beside it. */
export default function StudioCustom({ content, ctx }: VariantProps<CustomContent>) {
  const paragraphs = content.text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  return (
    <Board ctx={ctx} kind="custom">
      <div data-tile="l" className="sb-text">
        {paragraphs.map((p, i) => (
          <p key={i} dir="auto">
            {rich(p)}
          </p>
        ))}
        {content.buttons.length ? (
          <ul className="sb-row">
            {content.buttons.map((b, i) => (
              <li key={i}>
                <a href={b.href} className="pf-btn sb-btn" {...away(b.href)}>
                  <bdi>{b.label}</bdi>
                  {b.href.startsWith('https://') ? <span className="sr-only">{ctx.strings.section.newTab}</span> : null}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      {content.image ? (
        <div data-tile="t" className="sb-pic">
          <Picture
            image={content.image}
            assets={ctx.assets}
            basePath={ctx.basePath}
            fallbackAlt={titleOf(ctx, 'custom')}
          />
        </div>
      ) : null}
    </Board>
  );
}
