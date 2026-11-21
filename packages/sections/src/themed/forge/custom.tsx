import { Picture, type VariantProps } from '@portfolioforge/engine';
import { isHttps } from '@portfolioforge/schema/marks';
import { rich } from '../../hero/rich';
import type { CustomContent } from '../../custom/schema';
import { Scene, SceneTitle, titleOf } from './tier2-scene';

/** The text as a statement with its buttons; the picture, when there is one, beside it. */
export default function ForgeCustom({ content, ctx }: VariantProps<CustomContent>) {
  const title = titleOf(ctx, 'custom');
  const paragraphs = content.text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  return (
    <Scene layout="custom" data-pic={content.image ? '' : undefined}>
      <SceneTitle id={ctx.headingId} title={title} />
      <div className="fg-text">
        {paragraphs.map((p, i) => (
          <p key={i} dir="auto">
            {rich(p)}
          </p>
        ))}
      </div>
      {content.image ? (
        <figure className="fg-figure">
          <Picture image={content.image} assets={ctx.assets} basePath={ctx.basePath} fallbackAlt={title} />
        </figure>
      ) : null}
      {content.buttons.length ? (
        <ul className="fg-buttons">
          {content.buttons.map((b, i) => (
            <li key={i}>
              <a
                href={b.href}
                className="pf-btn forge-btn"
                {...(isHttps(b.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                {b.label}
                {isHttps(b.href) ? <span className="sr-only">{ctx.strings.section.newTab}</span> : null}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </Scene>
  );
}
