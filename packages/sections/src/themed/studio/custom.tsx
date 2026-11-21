import { Picture, type VariantProps } from '@portfolioforge/engine';
import { isHttps } from '@portfolioforge/schema/marks';
import { rich } from '../../hero/rich';
import type { CustomContent } from '../../custom/schema';
import { Board, away, titleOf } from './tier2-board';

/** The text in a column with its buttons, the picture beside it. */
export default function StudioCustom({ content, ctx }: VariantProps<CustomContent>) {
  const paragraphs = content.text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  return (
    <Board ctx={ctx} kind="custom" className="st-custom">
      <div className="st-custom-text">
        {paragraphs.map((p, i) => (
          <p key={i} dir="auto">
            {rich(p)}
          </p>
        ))}
        {content.buttons.length ? (
          <ul className="st-tags">
            {content.buttons.map((b, i) => (
              <li key={i}>
                <a href={b.href} className="pf-btn" {...away(b.href)}>
                  <bdi>{b.label}</bdi>
                  {isHttps(b.href) ? <span className="sr-only">{ctx.strings.section.newTab}</span> : null}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      {content.image ? (
        <div className="st-custom-pic">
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
