import { Picture, type VariantProps } from '@portfolioforge/engine';
import { rich } from '../../hero/rich';
import type { CustomContent } from '../../custom/schema';
import { outside, PaperHeading, titleOf } from './tier2-kit';

/** An article: text in the column grid with a drop cap, the picture as a plate, buttons as underlined links. */
export default function PaperCustom({ content, ctx }: VariantProps<CustomContent>) {
  const paragraphs = content.text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  return (
    <div data-slot="panel" className="p2">
      <PaperHeading ctx={ctx} kind="custom" />
      <article className="p2-article">
        {content.image ? (
          <figure className="p2-plate">
            <Picture
              image={content.image}
              assets={ctx.assets}
              basePath={ctx.basePath}
              fallbackAlt={titleOf(ctx, 'custom')}
              className="p2-plate-img"
            />
          </figure>
        ) : null}
        <div className="p2-cols p2-body">
          {paragraphs.map((p, i) => (
            <p key={i} className={i === 0 ? 'p2-dropcap' : undefined}>
              {rich(p)}
            </p>
          ))}
        </div>
        {content.buttons.length ? (
          <ul className="p2-links">
            {content.buttons.map((b, i) => (
              <li key={i}>
                <a href={b.href} className="pf-btn p2-link-btn" {...outside(b.href)}>
                  {b.label}
                  <span aria-hidden className="p2-arrow">
                    {' '}
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </article>
    </div>
  );
}
