import { Picture, type VariantProps } from '@portfolioforge/engine';
import type { CustomContent } from '../../custom/schema';
import { rich } from '../../hero/rich';
import { external, Output, sectionId } from './tier2-kit';

/** `cat <id>.txt`: the text as plain output, the picture dithered, the buttons as `[ label ]` tokens. */
export default function TerminalCustom({ content, ctx }: VariantProps<CustomContent>) {
  const title = ctx.title ?? ctx.strings.sections.custom ?? 'More';
  const paragraphs = content.text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  return (
    <Output ctx={ctx} kind="custom" command={`cat ${sectionId(ctx)}.txt`}>
      {content.image ? (
        <Picture
          image={content.image}
          assets={ctx.assets}
          basePath={ctx.basePath}
          fallbackAlt={title}
          className="term2-dither term2-picture"
        />
      ) : null}
      {paragraphs.map((p, i) => (
        <p key={i} className="term2-text">
          {rich(p)}
        </p>
      ))}
      {content.buttons.length ? (
        <ul className="term2-tags">
          {content.buttons.map((b, i) => (
            <li key={i}>
              <a href={b.href} className="pf-btn term2-btn" {...external(b.href)}>
                <span aria-hidden>[ </span>
                {b.label}
                <span aria-hidden> ]</span>
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </Output>
  );
}
