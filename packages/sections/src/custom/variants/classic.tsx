import { Picture, type VariantProps } from '@portfolioforge/engine';
import { Panel, PanelContent, PanelHeading } from '@portfolioforge/themes/classic';
import { isHttps } from '@portfolioforge/schema/marks';
import { rich } from '../../hero/rich';
import type { CustomContent } from '../schema';

export default function Classic({ content, ctx }: VariantProps<CustomContent>) {
  const title = ctx.title ?? 'More';
  const paragraphs = content.text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  return (
    <Panel>
      <PanelHeading id={ctx.headingId.replace(/-title$/, '')} title={title} />
      <PanelContent className="grid gap-4">
        {content.image ? (
          <Picture
            image={content.image}
            assets={ctx.assets}
            basePath={ctx.basePath}
            fallbackAlt={title}
            className="h-auto w-full rounded-lg border border-line object-cover"
          />
        ) : null}
        {paragraphs.map((p, i) => (
          <p key={i} className="text-balance">
            {/* bdi: a Latin sentence on a right-to-left page keeps its full stop at its end. */}
            <bdi>{rich(p)}</bdi>
          </p>
        ))}
        {content.buttons.length ? (
          <ul className="flex flex-wrap gap-2">
            {content.buttons.map((b, i) => (
              <li key={i}>
                <a
                  href={b.href}
                  className="pf-btn inline-flex items-center rounded-full border border-line px-3 py-1.5 text-sm no-underline hover:bg-muted"
                  {...(isHttps(b.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  {b.label}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </PanelContent>
    </Panel>
  );
}
