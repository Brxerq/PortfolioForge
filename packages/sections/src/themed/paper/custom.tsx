import { Picture, type VariantProps } from '@portfolioforge/engine';
import { rich } from '../../hero/rich';
import type { CustomContent } from '../../custom/schema';
import { PaperHeading, PaperPanel } from './kit';
import { Arrow, NewTab, kindName, outside } from './tier2-kit';

/** An article: text in the column grid with a drop cap, the picture as a plate, buttons as underlined links. */
export default function PaperCustom({ content, ctx }: VariantProps<CustomContent>) {
  const title = ctx.title ?? kindName(ctx, 'custom');
  const paragraphs = content.text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  return (
    <PaperPanel>
      <PaperHeading ctx={ctx} kind="custom" />
      <article className="p2-article">
        {content.image ? (
          <figure className="pp-plate p2-plate">
            <Picture image={content.image} assets={ctx.assets} basePath={ctx.basePath} fallbackAlt={title} />
          </figure>
        ) : null}
        <div className="pp-cols">
          {paragraphs.map((p, i) => (
            <p key={i} dir="auto" className={i === 0 ? 'pp-drop' : undefined}>
              {rich(p)}
            </p>
          ))}
        </div>
        {content.buttons.length ? (
          <ul className="p2-links">
            {content.buttons.map((b, i) => (
              <li key={i}>
                <a href={b.href} className="pf-btn" {...outside(b.href)}>
                  {b.label}
                  <NewTab href={b.href} ctx={ctx} />
                  <Arrow />
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </article>
    </PaperPanel>
  );
}
