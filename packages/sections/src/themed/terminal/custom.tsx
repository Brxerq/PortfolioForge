import { Picture, type VariantProps } from '@portfolioforge/engine';
import type { CustomContent } from '../../custom/schema';
import { rich } from '../../hero/rich';
import { external, Output } from './tier2-kit';

/** The text as plain output, the picture dithered, the buttons as `[ label ]` tokens. */
export default function TerminalCustom({ content, ctx }: VariantProps<CustomContent>) {
  const title = ctx.title ?? ctx.strings.sections.custom ?? '';
  const paragraphs = content.text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  return (
    <Output ctx={ctx}>
      {content.image ? (
        <div className="term-dither term2-picture">
          <Picture image={content.image} assets={ctx.assets} basePath={ctx.basePath} fallbackAlt={title} />
          <span className="term-ink-a" aria-hidden />
          <span className="term-ink-b" aria-hidden />
        </div>
      ) : null}
      {paragraphs.map((p, i) => (
        <p key={i} className="term2-text" dir="auto">
          {rich(p)}
        </p>
      ))}
      {content.buttons.length ? (
        <ul className="term-tags">
          {content.buttons.map((b, i) => (
            <li key={i}>
              <a href={b.href} className="pf-btn" {...external(b.href)}>
                {b.label}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </Output>
  );
}
